import { NextRequest, NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/guards";
import { listAuditLogs } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    const auth = await authorizeApi("audit:read", req);
    if (!auth.ok) return auth.response;
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit")) || 100, 500);
    const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);
    const action = searchParams.get("action") ?? undefined;
    const actorId = searchParams.get("actorId") ?? undefined;
    const logs = await listAuditLogs({ limit, offset, action, actorId });
    return NextResponse.json(logs);
}
