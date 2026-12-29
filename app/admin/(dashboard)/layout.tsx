import React from "react";
import {
    authProvider,
    getSession,
    managesUsersExternally,
} from "@/lib/auth";
import { requirePageSession } from "@/lib/auth/guards";
import { getUser } from "@/lib/users";
import { listFallbackQuotes } from "@/lib/fallback-quotes";
import { hasPermission } from "@/lib/auth/permissions";
import AdminSidebar from "./AdminSidebar";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Authoritative server-side auth check; the proxy is only an optimistic gate.
    const session = await requirePageSession();

    let displayName = session.username;
    if (!displayName && !managesUsersExternally) {
        const me = await getUser(session.userId);
        displayName = me?.username;
    }

    const fallbackCount = hasPermission(session.role, "quotes:read")
        ? (await listFallbackQuotes()).length
        : 0;

    return (
        <div className="flex min-h-screen bg-background">
            <AdminSidebar
                displayName={displayName ?? session.userId}
                role={session.role}
                authProvider={authProvider}
                managesUsersExternally={managesUsersExternally}
                fallbackCount={fallbackCount}
            />
            <div className="flex min-w-0 flex-1 flex-col">
                <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
                    {children}
                </main>
                <footer className="border-t px-8 py-4 text-xs text-muted-foreground/70">
                    Afritouch Admin Console · Changes are recorded in the audit log
                </footer>
            </div>
        </div>
    );
}
