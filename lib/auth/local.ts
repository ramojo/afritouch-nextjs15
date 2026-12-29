import crypto from "crypto";
import { config } from "@/lib/config";
import { isRole } from "@/lib/auth/permissions";
import type { SessionPayload } from "./types";

export const SESSION_COOKIE = "admin_session";

const DEFAULT_SECRET = "change-me-in-production-please";

function getSecret(): string {
    const secret = config.auth.secret;
    if (process.env.NODE_ENV === "production" && secret === DEFAULT_SECRET) {
        throw new Error(
            "ADMIN_SECRET must be set to a strong, unique value in production",
        );
    }
    return secret;
}

function sign(value: string): string {
    return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

function b64url(s: string): string {
    return Buffer.from(s).toString("base64url");
}

function fromB64url(s: string): string {
    return Buffer.from(s, "base64url").toString();
}

/**
 * Create a signed, expiring session token. Stateless verification (used by the
 * proxy for optimistic checks) checks the signature and expiry; server-side
 * checks additionally verify the session record and current user role.
 */
export function makeSessionToken(payload: SessionPayload): string {
    if (!payload.sid || !payload.exp) {
        throw new Error("Session token requires sid and exp");
    }
    const encoded = b64url(JSON.stringify(payload));
    return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(
    token: string | undefined,
): SessionPayload | null {
    if (!token) return null;
    const i = token.lastIndexOf(".");
    if (i === -1) return null;
    const payload = token.slice(0, i);
    const sig = token.slice(i + 1);
    if (!payload || !sig) return null;
    try {
        const expected = sign(payload);
        if (sig.length !== expected.length) return null;
        if (
            !crypto.timingSafeEqual(
                Buffer.from(sig, "hex"),
                Buffer.from(expected, "hex"),
            )
        ) {
            return null;
        }
    } catch {
        return null;
    }
    try {
        const parsed = JSON.parse(fromB64url(payload)) as Partial<SessionPayload>;
        if (
            typeof parsed?.userId !== "string" ||
            !parsed.userId ||
            typeof parsed.sid !== "string" ||
            !parsed.sid ||
            typeof parsed.exp !== "number" ||
            !Number.isFinite(parsed.exp) ||
            parsed.exp <= Math.floor(Date.now() / 1000) ||
            !isRole(parsed.role)
        ) {
            return null;
        }
        return {
            userId: parsed.userId,
            role: parsed.role,
            username:
                typeof parsed.username === "string"
                    ? parsed.username
                    : undefined,
            sid: parsed.sid,
            exp: parsed.exp,
        };
    } catch {
        return null;
    }
}
