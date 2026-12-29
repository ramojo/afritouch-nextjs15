import { NextRequest, NextResponse } from "next/server";
import { clerkMiddleware } from "@clerk/nextjs/server";
import { config as appConfig } from "@/lib/config";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/local";
import { hasPermission, type Permission } from "@/lib/auth/permissions";

/**
 * Segment-boundary prefixes. Replaces Clerk's deprecated createRouteMatcher.
 * These checks are optimistic: route handlers and server components repeat the
 * authoritative permission checks against the current user record.
 */
const PROTECTED_PREFIXES = [
    "/admin",
    "/api/packages",
    "/api/menu-items",
    "/api/quotes",
    "/api/upload",
    "/api/admin/profile",
    "/api/admin/audit",
    "/api/admin/fallback-quotes",
    "/api/users",
] as const;

function isProtectedPath(pathname: string): boolean {
    return PROTECTED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
}

function requiredApiPermission(pathname: string, method: string): Permission | null {
    const isWrite = method !== "GET" && method !== "HEAD";
    if (pathname.startsWith("/api/packages")) {
        return isWrite ? "packages:write" : "packages:read";
    }
    if (pathname.startsWith("/api/menu-items")) {
        // The dish catalogue is public read-only; writes require admin.
        return isWrite ? "menu:write" : null;
    }
    if (pathname.startsWith("/api/quotes")) {
        return isWrite ? "quotes:write" : "quotes:read";
    }
    if (pathname.startsWith("/api/upload")) return "upload:write";
    if (pathname.startsWith("/api/users")) {
        return isWrite ? "users:write" : "users:read";
    }
    if (pathname.startsWith("/api/admin/audit")) return "audit:read";
    if (pathname.startsWith("/api/admin/fallback-quotes")) {
        return isWrite ? "quotes:write" : "quotes:read";
    }
    if (pathname.startsWith("/api/admin/profile")) return "admin:access";
    return null;
}

// ---------------------------------------------------------------------------
// Local-auth proxy
// ---------------------------------------------------------------------------
async function localProxy(req: NextRequest): Promise<NextResponse | undefined> {
    const { pathname } = req.nextUrl;
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    const session = verifySessionToken(token);

    if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
        if (!session) {
            const url = req.nextUrl.clone();
            url.pathname = "/admin/login";
            url.searchParams.set("next", pathname);
            return NextResponse.redirect(url);
        }
        const adminOnly = ["/admin/users", "/admin/audit"];
        if (adminOnly.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
            if (!hasPermission(session.role, "users:read")) {
                const url = req.nextUrl.clone();
                url.pathname = "/admin";
                url.search = "";
                return NextResponse.redirect(url);
            }
        }
    }

    if (pathname === "/admin/login" && session) {
        const url = req.nextUrl.clone();
        url.pathname = "/admin";
        url.search = "";
        return NextResponse.redirect(url);
    }

    const permission = requiredApiPermission(pathname, req.method);
    if (permission) {
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        if (!hasPermission(session.role, permission)) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
    }

    return NextResponse.next();
}

// ---------------------------------------------------------------------------
// Clerk-auth proxy
// ---------------------------------------------------------------------------
const clerkProxy = clerkMiddleware(async (auth, req) => {
    const { pathname } = req.nextUrl;
    const isPublicMenuRead =
        pathname.startsWith("/api/menu-items") && req.method === "GET";
    if (isPublicMenuRead || !isProtectedPath(pathname)) return;
    const { userId } = await auth();
    if (!userId) {
        const url = req.nextUrl.clone();
        if (url.pathname.startsWith("/api/")) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }
        url.pathname = "/admin/login";
        url.searchParams.set("next", req.nextUrl.pathname);
        return NextResponse.redirect(url);
    }
});

// ---------------------------------------------------------------------------
// Selector
// ---------------------------------------------------------------------------
export const proxy =
    appConfig.auth.provider === "clerk" ? clerkProxy : localProxy;

export const config = {
    matcher: [
        "/admin/:path*",
        "/api/packages/:path*",
        "/api/menu-items/:path*",
        "/api/quotes/:path*",
        "/api/upload/:path*",
        "/api/users/:path*",
        "/api/admin/:path*",
    ],
};
