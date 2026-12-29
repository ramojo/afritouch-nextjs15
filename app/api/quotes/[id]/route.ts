import { NextRequest, NextResponse } from "next/server";
import { getQuote, updateQuote } from "@/lib/quotes";
import { QuotePatch, QUOTE_STATUSES } from "@/app/types/quote";
import { authorizeApi } from "@/lib/auth/guards";
import { buildChanges, recordAudit } from "@/lib/audit";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
    const auth = await authorizeApi("quotes:read", req);
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const quote = await getQuote(id);
    if (!quote) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(quote);
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
    const auth = await authorizeApi("quotes:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await params;
    let body: Partial<QuotePatch>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    if (body.status && !QUOTE_STATUSES.includes(body.status as never)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    if (
        body.lineItemPrices?.some(
            (p) => !Number.isInteger(p.unitPrice) || p.unitPrice < 0,
        )
    ) {
        return NextResponse.json(
            { error: "Prices must be whole positive numbers" },
            { status: 400 },
        );
    }
    const before = await getQuote(id);
    const updated = await updateQuote(id, body as QuotePatch);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const changes = buildChanges(
        before as unknown as Record<string, unknown>,
        updated as unknown as Record<string, unknown>,
    );
    const priced = Boolean(body.lineItemPrices?.length);
    await recordAudit(auth.session, {
        action: priced ? "quote.costing.updated" : "quote.status.updated",
        targetType: "quote",
        targetId: id,
        summary: priced
            ? `Updated costing for ${before?.name ?? "quote"} (estimate ${
                  before?.estimatedTotal ?? "—"
              } → ${updated.estimatedTotal ?? "—"})`
            : `Set status of ${before?.name ?? "quote"} to "${updated.status}"`,
        changes,
    });
    return NextResponse.json(updated);
}
