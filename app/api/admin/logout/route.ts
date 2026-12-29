import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { revokeLocalSession } from "@/lib/auth/local-sessions";
import { recordAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    const payload = verifySessionToken(token);
    await revokeLocalSession(payload?.sid);
    if (payload) {
        await recordAudit(payload, {
            action: "auth.logout",
            targetType: "session",
            targetId: payload.userId,
            summary: `${payload.username ?? payload.userId} signed out`,
        });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set({
        name: SESSION_COOKIE,
        value: "",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
    });
    return res;
}
