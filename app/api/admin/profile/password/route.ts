import { NextRequest, NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/guards";
import { recordAudit } from "@/lib/audit";
import { changeOwnPassword } from "@/lib/users";

export async function POST(req: NextRequest) {
    const auth = await authorizeApi("admin:access", req);
    if (!auth.ok) return auth.response;

    const body = await req.json().catch(() => ({}));
    const currentPassword =
        typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
        typeof body?.newPassword === "string" ? body.newPassword : "";
    try {
        await changeOwnPassword(auth.session.userId, currentPassword, newPassword);
        await recordAudit(auth.session, {
            action: "auth.password.changed",
            targetType: "user",
            targetId: auth.session.userId,
            summary: `${auth.session.username ?? auth.session.userId} changed their password`,
        });
        return NextResponse.json({ ok: true });
    } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed";
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}
