import { NextRequest, NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/guards";
import { recordAudit } from "@/lib/audit";
import {
    getFallbackQuote,
    removeFallbackQuote,
} from "@/lib/fallback-quotes";
import { createQuote } from "@/lib/quotes";

type Ctx = { params: Promise<{ id: string }> };

/** Restore a recovered quote into the primary quotes store. */
export async function POST(req: NextRequest, ctx: Ctx) {
    const auth = await authorizeApi("quotes:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    const fallback = await getFallbackQuote(id);
    if (!fallback) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    try {
        const quote = await createQuote(fallback.input);
        await removeFallbackQuote(id);
        await recordAudit(auth.session, {
            action: "quote.restored_from_fallback",
            targetType: "quote",
            targetId: quote.id,
            summary: `Restored recovered quote for ${fallback.input.name} (ref ${id})`,
            metadata: { fallbackReference: id },
        });
        return NextResponse.json({ ok: true, quote });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Restore failed";
        console.error("Failed to restore fallback quote:", err);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

/** Dismiss a recovered quote that was handled manually (e.g. from the email). */
export async function DELETE(req: NextRequest, ctx: Ctx) {
    const auth = await authorizeApi("quotes:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    const fallback = await getFallbackQuote(id);
    if (!fallback) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await removeFallbackQuote(id);
    await recordAudit(auth.session, {
        action: "quote.fallback_dismissed",
        targetType: "quote",
        targetId: id,
        summary: `Dismissed recovered quote for ${fallback.input.name} (ref ${id})`,
    });
    return NextResponse.json({ ok: true });
}
