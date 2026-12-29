import crypto from "crypto";
import { config } from "@/lib/config";
import storage from "@/lib/storage";
import type { Role } from "@/lib/users-types";
import { makeSessionToken } from "./local";
import type { SessionPayload } from "./types";

const SESSION_TTL_MS = config.auth.sessionTtlSeconds * 1000;

/** Create a revocable local session and return the signed cookie token. */
export async function createLocalSession(user: {
    id: string;
    username: string;
    role: Role;
}): Promise<{ token: string; maxAge: number }> {
    const sid = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
    await storage.sessions.create({
        id: sid,
        userId: user.id,
        expiresAt: expiresAt.toISOString(),
    });
    const payload: SessionPayload = {
        userId: user.id,
        role: user.role,
        username: user.username,
        sid,
        exp: Math.floor(expiresAt.getTime() / 1000),
    };
    return { token: makeSessionToken(payload), maxAge: config.auth.sessionTtlSeconds };
}

/**
 * Server-side session validation: verifies the signed token, the revocable
 * session record, and the user's *current* role from storage (so role changes
 * and password resets take effect immediately).
 */
export async function resolveLocalSession(
    token: string | undefined,
    verify: (t: string | undefined) => SessionPayload | null,
): Promise<SessionPayload | null> {
    const payload = verify(token);
    if (!payload?.sid) return null;
    try {
        const session = await storage.sessions.get(payload.sid);
        if (!session || session.userId !== payload.userId) return null;
        if (new Date(session.expiresAt).getTime() <= Date.now()) {
            await storage.sessions.delete(payload.sid);
            return null;
        }
        const user = await storage.users.get(payload.userId);
        if (!user) return null;
        return {
            userId: user.id,
            role: user.role,
            username: user.username,
            sid: payload.sid,
            exp: payload.exp,
        };
    } catch (err) {
        console.error("[auth] Session lookup failed:", err);
        return null;
    }
}

export async function revokeLocalSession(sid: string | undefined): Promise<void> {
    if (!sid) return;
    try {
        await storage.sessions.delete(sid);
    } catch (err) {
        console.error("[auth] Failed to revoke session:", err);
    }
}

export async function revokeSessionsForUser(userId: string): Promise<void> {
    try {
        await storage.sessions.deleteForUser(userId);
    } catch (err) {
        console.error("[auth] Failed to revoke user sessions:", err);
    }
}
