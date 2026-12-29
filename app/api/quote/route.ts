import { NextRequest, NextResponse } from "next/server";
import { getTransport, QUOTE_TO, QUOTE_FROM } from "@/lib/mailer";
import { createQuote } from "@/lib/quotes";
import { getMenuItem } from "@/lib/menu-items";
import { estimatedQuoteTotal as computeTotal } from "@/lib/menu-catalog";
import { QuoteInput, QuoteLineItem } from "@/app/types/quote";
import { MENU_CATEGORIES, MenuCategory } from "@/app/types/menu";
import { annotateFallbackQuote, appendFallbackQuote } from "@/lib/fallback-quotes";
import { sendAlert } from "@/lib/alerts";
import { submitQuote } from "@/lib/quote-submission";

type QuotePayload = {
    name?: string;
    email?: string;
    phone?: string;
    whatsapp?: string;
    packageName?: string;
    packageId?: string;
    guestCount?: string | number;
    eventDate?: string;
    location?: string;
    notes?: string;
    kind?: "package" | "custom";
    lineItems?: Array<{
        itemId?: string | null;
        name: string;
        category: string;
        unitPrice?: number | null;
        custom?: boolean;
    }>;
};

const escapeHtml = (s: string) =>
    s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

function buildStaffEmail(args: {
    input: QuoteInput;
    savedId?: string;
    fallbackReference?: string;
    estimatedTotal: number | null;
}) {
    const { input, savedId, fallbackReference, estimatedTotal } = args;
    const pkg = input.packageName || "Custom Menu";
    const lineItemsForEmail: QuoteLineItem[] = (input.lineItems ?? []).map((li) => ({
        itemId: li.itemId ?? null,
        name: li.name,
        category: li.category,
        unitPrice: li.unitPrice ?? null,
        custom: li.custom ?? false,
        pendingCosting: li.pendingCosting ?? false,
    }));
    const emailTotal =
        estimatedTotal ?? computeTotal(input.guestCount, lineItemsForEmail);

    const rows: [string, string][] = [
        ["Name", input.name],
        ["Email", input.email],
        ["Phone", input.phone],
        ["WhatsApp", input.whatsapp || "—"],
        ["Package / Menu", pkg],
        ["Guest Count", String(input.guestCount || "—")],
        ["Event Date", input.eventDate || "—"],
        ["Location", input.location || "—"],
        ["Notes", input.notes || "—"],
    ];

    if (lineItemsForEmail.length > 0) {
        rows.push(["—— Menu Items ——", ""]);
        lineItemsForEmail.forEach((li) => {
            const price = li.pendingCosting
                ? "Awaiting price"
                : li.unitPrice != null
                  ? `KES ${li.unitPrice.toLocaleString("en-KE")} × ${input.guestCount}`
                  : "—";
            rows.push([`  ${li.name}`, price]);
        });
        rows.push([
            "Estimated total",
            emailTotal != null
                ? `KES ${emailTotal.toLocaleString("en-KE")}`
                : "Awaiting costing",
        ]);
    }
    if (fallbackReference) {
        rows.push(["Recovery Reference", fallbackReference]);
    }

    const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
    const html = `
        <div style="font-family:system-ui,Arial,sans-serif;color:#1a1a1a">
          ${
              fallbackReference
                  ? `<p style="margin:0 0 12px;padding:10px 14px;background:#fff4e5;border-left:4px solid #d97706;color:#92400e"><strong>DATABASE RECOVERY COPY</strong> — Primary save failed. Restore this quote from /admin/fallback-quotes. Reference: ${escapeHtml(fallbackReference)}</p>`
                  : ""
          }
          <h2 style="margin:0 0 12px">New Quote Request${savedId ? ` <small style="color:#999">#${savedId.slice(0, 8)}</small>` : ""}</h2>
          <p style="margin:0 0 16px;color:#555">Package: <strong>${escapeHtml(pkg)}</strong></p>
          <table style="border-collapse:collapse;width:100%;max-width:560px">
            ${rows
                .map(
                    ([k, v]) =>
                        `<tr>
              <td style="padding:8px 12px;border:1px solid #eee;background:#faf7f2;font-weight:600;white-space:nowrap">${escapeHtml(k)}</td>
              <td style="padding:8px 12px;border:1px solid #eee">${escapeHtml(v).replace(/\n/g, "<br>")}</td>
            </tr>`,
                )
                .join("")}
          </table>
          ${savedId ? `<p style="margin-top:16px;color:#888;font-size:12px">Quote ID: ${savedId}</p>` : ""}
        </div>`;

    return {
        from: `"Afritouch Website" <${QUOTE_FROM}>`,
        to: QUOTE_TO,
        replyTo: `"${input.name}" <${input.email}>`,
        subject: `${fallbackReference ? "[RECOVERY] " : ""}Quote Request: ${pkg} — ${input.name}`,
        text,
        html,
    };
}

export async function POST(req: NextRequest) {
    let body: QuotePayload;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const name = body.name?.trim();
    const email = body.email?.trim();
    const phone = body.phone?.trim();

    if (!name || !email || !phone) {
        return NextResponse.json(
            { error: "Name, email and phone are required." },
            { status: 400 },
        );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
            { error: "Please provide a valid email address." },
            { status: 400 },
        );
    }

    const guestCount = Number(body.guestCount ?? 0);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 10000) {
        return NextResponse.json(
            { error: "Guest count must be between 1 and 10,000." },
            { status: 400 },
        );
    }
    const kind = body.kind === "custom" ? "custom" : "package";
    const rawLineItems = body.lineItems ?? [];
    if (rawLineItems.length > 100) {
        return NextResponse.json(
            { error: "A menu can contain at most 100 items." },
            { status: 400 },
        );
    }

    // Prices always come from the admin-managed catalog, never from the client.
    // Unknown / ad-hoc dishes are saved with no price and flagged for costing.
    const lineItems: QuoteInput["lineItems"] = [];
    for (const li of rawLineItems) {
        const itemName = li.name?.trim();
        if (!itemName) continue;
        if (!MENU_CATEGORIES.includes(li.category as MenuCategory)) {
            return NextResponse.json(
                { error: `Invalid category for "${itemName}".` },
                { status: 400 },
            );
        }

        let catalogItem = null;
        if (li.itemId) {
            try {
                catalogItem = await getMenuItem(li.itemId);
            } catch (err) {
                console.error("Menu item lookup failed:", err);
            }
        }

        const priced =
            !!catalogItem &&
            !catalogItem.needsCosting &&
            catalogItem.pricePerPerson > 0;
        lineItems.push({
            itemId: catalogItem?.id ?? null,
            name: catalogItem?.name ?? itemName,
            category: (catalogItem?.category ?? li.category) as MenuCategory,
            custom: !catalogItem,
            unitPrice: priced ? catalogItem!.pricePerPerson : null,
            pendingCosting: !priced,
        });
    }

    const input: QuoteInput = {
        kind,
        packageId: body.packageId ?? null,
        packageName: body.packageName?.trim() || (kind === "custom" ? "Custom Menu" : null),
        name,
        email,
        phone,
        whatsapp: body.whatsapp?.trim() || null,
        guestCount,
        eventDate: body.eventDate?.trim() ?? new Date().toISOString().slice(0, 10),
        location: body.location?.trim() ?? "",
        notes: body.notes?.trim() || null,
        lineItems,
    };

    const transport = getTransport();
    const result = await submitQuote(input, {
        saveQuote: async (quoteInput) => {
            const saved = await createQuote(quoteInput);
            return { id: saved.id, estimatedTotal: saved.estimatedTotal };
        },
        sendStaffEmail: async (args) => {
            if (!transport) throw new Error("SMTP is not configured");
            await transport.sendMail(buildStaffEmail(args));
        },
        saveFallback: appendFallbackQuote,
        sendAlert,
    });

    if (result.status === "saved") {
        if (!transport) {
            return NextResponse.json(
                {
                    error: "EMAIL_NOT_CONFIGURED",
                    message:
                        "Email service is not configured. Please set SMTP_HOST, SMTP_USER and SMTP_PASS.",
                    savedId: result.savedId,
                },
                { status: 503 },
            );
        }
        return NextResponse.json({
            ok: true,
            savedId: result.savedId,
            emailSent: result.emailSent,
            ...(result.warning ? { warning: result.warning } : {}),
        });
    }

    if (result.status === "fallback") {
        await annotateFallbackQuote(result.reference, {
            emailSent: result.emailSent,
            alertChannels: result.alertChannels,
        }).catch((err) => console.error("Failed to annotate fallback quote:", err));
        return NextResponse.json({
            ok: true,
            fallback: true,
            reference: result.reference,
            emailSent: result.emailSent,
            message:
                "Your inquiry was safely recorded in our recovery queue even though our main system is temporarily unavailable. Our team has been alerted and will contact you shortly.",
        });
    }

    return NextResponse.json(
        {
            ok: false,
            error: "QUOTE_SAVE_FAILED",
            reference: result.reference,
            warning:
                "Our systems are temporarily unable to record your request. Please call or email us directly with reference " +
                result.reference +
                " so we can assist you.",
        },
        { status: 503 },
    );
}
