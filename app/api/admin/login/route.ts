import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";
import { createLocalSession } from "@/lib/auth/local-sessions";
import {
    clientKey,
    clearFailedLogins,
    isLoginThrottled,
    recordFailedLogin,
} from "@/lib/auth/rate-limit";
import { recordAudit } from "@/lib/audit";
import { verifyLogin } from "@/lib/users";

export async function POST(req: NextRequest) {
    const key = clientKey(req);
    if (isLoginThrottled(key)) {
        return NextResponse.json(
            { error: "Too many failed sign-in attempts. Try again later." },
            { status: 429 },
        );
    }

    const body = await req.json().catch(() => ({}));
    const username =
        typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
        return NextResponse.json(
            { error: "Username and password are required" },
            { status: 400 },
        );
    }

    const user = await verifyLogin(username, password);
    if (!user) {
        recordFailedLogin(key);
        await recordAudit(null, {
            action: "auth.login.failed",
            targetType: "session",
            summary: `Failed sign-in for "${username}"`,
            metadata: { username, ip: key },
        });
        return NextResponse.json(
            { error: "Invalid username or password" },
            { status: 401 },
        );
    }

    try {
        const { token, maxAge } = await createLocalSession(user);
        clearFailedLogins(key);
        await recordAudit(
            { userId: user.id, role: user.role, username: user.username },
            {
                action: "auth.login",
                targetType: "session",
                targetId: user.id,
                summary: `${user.username} signed in`,
                metadata: { ip: key },
            },
        );

        const res = NextResponse.json({
            ok: true,
            user: { id: user.id, username: user.username, role: user.role },
        });
        res.cookies.set({
            name: SESSION_COOKIE,
            value: token,
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge,
        });
        return res;
    } catch (err) {
        console.error("[auth] Could not create session:", err);
        return NextResponse.json(
            {
                error:
                    "Sign-in is not configured securely. Set a strong ADMIN_SECRET.",
            },
            { status: 500 },
        );
    }
}
