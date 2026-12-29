import { NextRequest, NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/guards";
import { listFallbackQuotes } from "@/lib/fallback-quotes";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    const auth = await authorizeApi("quotes:read", req);
    if (!auth.ok) return auth.response;
    const quotes = await listFallbackQuotes();
    return NextResponse.json(quotes, {
        headers: { "Cache-Control": "no-store" },
    });
}
