import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { config } from "@/lib/config";
import { getSession } from "./index";
import { hasPermission, type Permission } from "./permissions";
import type { SessionPayload } from "./types";

export type AuthorizationResult =
    | { ok: true; session: SessionPayload }
    | { ok: false; response: NextResponse };

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Defence-in-depth origin check for browser requests. SameSite=Lax cookies
 * already stop cross-site POSTs; this rejects forged Origin headers too.
 */
function isAllowedOrigin(req: NextRequest): boolean {
    const origin = req.headers.get("origin");
    if (!origin) return true;
    try {
        const originHost = new URL(origin).host;
        const allowedHosts = new Set([req.nextUrl.host]);
        try {
            allowedHosts.add(new URL(config.site.url).host);
        } catch {
            /* ignore invalid site URL */
        }
        return allowedHosts.has(originHost);
    } catch {
        return false;
    }
}

/**
 * Authoritative server-side check for API route handlers. The proxy provides
 * fast optimistic redirects, but every handler must call this (or an equivalent)
 * before touching data.
 */
export async function authorizeApi(
    permission: Permission,
    req?: NextRequest,
): Promise<AuthorizationResult> {
    const session = await getSession();
    if (!session) {
        return {
            ok: false,
            response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
        };
    }
    if (!hasPermission(session.role, permission)) {
        return {
            ok: false,
            response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
        };
    }
    if (req && MUTATING_METHODS.has(req.method) && !isAllowedOrigin(req)) {
        return {
            ok: false,
            response: NextResponse.json({ error: "Invalid origin" }, { status: 403 }),
        };
    }
    return { ok: true, session };
}

/** Server-component guard: redirects unauthenticated visitors to login. */
export async function requirePageSession(): Promise<SessionPayload> {
    const session = await getSession();
    if (!session) redirect("/admin/login");
    return session;
}

/** Server-component guard: enforces a permission or redirects to the dashboard. */
export async function requirePagePermission(
    permission: Permission,
): Promise<SessionPayload> {
    const session = await requirePageSession();
    if (!hasPermission(session.role, permission)) redirect("/admin");
    return session;
}
