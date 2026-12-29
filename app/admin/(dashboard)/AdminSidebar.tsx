"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import {
    ArrowUpRight,
    FileText,
    LayoutDashboard,
    LifeBuoy,
    LogOut,
    Menu,
    PackagePlus,
    ShieldCheck,
    Utensils,
    Users,
    UserRound,
    X,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/auth/permissions";
import type { Role } from "@/lib/users-types";

type NavItem = {
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    exact?: boolean;
};

type Props = {
    displayName: string;
    role: Role;
    authProvider: "local" | "clerk";
    managesUsersExternally: boolean;
    fallbackCount: number;
};

function ClerkSignOut() {
    const { signOut } = useClerk();
    return (
        <button
            type="button"
            onClick={() => void signOut({ redirectUrl: "/admin/login" })}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
            <LogOut className="h-4 w-4" />
        </button>
    );
}

function initials(name: string): string {
    return name
        .split(/[\s@._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

export default function AdminSidebar({
    displayName,
    role,
    authProvider,
    managesUsersExternally,
    fallbackCount,
}: Props) {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);

    const isAdmin = role === "admin" || role === "superadmin";
    const isSuperadmin = role === "superadmin";

    const sections: { title: string; items: NavItem[] }[] = [
        {
            title: "Catalogue",
            items: [
                { href: "/admin", label: "Packages", icon: LayoutDashboard, exact: true },
                { href: "/admin/menu-items", label: "Menu Items", icon: Utensils },
                ...(isAdmin
                    ? [
                          {
                              href: "/admin/menu-items/import",
                              label: "Import Dishes",
                              icon: PackagePlus,
                          },
                      ]
                    : []),
            ],
        },
        {
            title: "Customers",
            items: [
                { href: "/admin/quotes", label: "Quotes", icon: FileText },
                ...(isAdmin
                    ? [
                          {
                              href: "/admin/fallback-quotes",
                              label: "Recovery Queue",
                              icon: LifeBuoy,
                              badge: fallbackCount,
                          },
                      ]
                    : []),
            ],
        },
        {
            title: "Administration",
            items: [
                ...(isSuperadmin
                    ? [
                          {
                              href: "/admin/audit",
                              label: "Audit Log",
                              icon: ShieldCheck,
                          },
                          ...(!managesUsersExternally
                              ? [
                                    {
                                        href: "/admin/users",
                                        label: "Users & Roles",
                                        icon: Users,
                                    },
                                ]
                              : []),
                      ]
                    : []),
                ...(!managesUsersExternally
                    ? [
                          {
                              href: "/admin/profile",
                              label: "My Profile",
                              icon: UserRound,
                          },
                      ]
                    : []),
            ],
        },
    ].filter((s) => s.items.length > 0);

    const isActive = (item: NavItem) =>
        item.exact
            ? pathname === item.href
            : pathname === item.href || pathname?.startsWith(`${item.href}/`);

    async function logout() {
        setBusy(true);
        await fetch("/api/admin/logout", { method: "POST" });
        router.push("/admin/login");
        router.refresh();
    }

    const sidebarBody = (
        <div className="flex h-full flex-col bg-[#0e1d1c] text-white">
            <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
                <Link href="/admin" className="flex items-center gap-3" onClick={() => setOpen(false)}>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-xs font-bold text-[#0e1d1c]">
                        AT
                    </span>
                    <span className="flex flex-col leading-none">
                        <span className="text-sm font-semibold tracking-tight">Afritouch</span>
                        <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/45">
                            Admin Console
                        </span>
                    </span>
                </Link>
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => setOpen(false)}
                    className="ml-auto rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6" aria-label="Admin navigation">
                {sections.map((section) => (
                    <div key={section.title}>
                        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                            {section.title}
                        </p>
                        <div className="space-y-1">
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        data-active={isActive(item)}
                                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/65 transition-colors hover:bg-white/8 hover:text-white data-[active=true]:bg-white/12 data-[active=true]:text-white"
                                    >
                                        <Icon className="h-4 w-4 shrink-0" />
                                        <span className="flex-1 truncate">{item.label}</span>
                                        {!!item.badge && (
                                            <span className="rounded-full bg-[#d97706] px-2 py-0.5 text-[10px] font-bold text-white">
                                                {item.badge}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-3">
                <Link
                    href="/"
                    className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-white/60 transition-colors hover:bg-white/8 hover:text-white"
                >
                    <ArrowUpRight className="h-4 w-4" />
                    View public site
                </Link>
                <div className="flex items-center gap-3 rounded-xl bg-white/6 p-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c76b43] text-xs font-bold text-white">
                        {initials(displayName) || "A"}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-white">{displayName}</p>
                        <p className="text-[11px] text-white/50">{ROLE_LABELS[role]}</p>
                    </div>
                    {authProvider === "clerk" ? (
                        <ClerkSignOut />
                    ) : (
                        <button
                            type="button"
                            onClick={() => void logout()}
                            disabled={busy}
                            aria-label="Sign out"
                            title="Sign out"
                            className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="hidden w-64 shrink-0 border-r border-white/10 lg:block">
                <div className="sticky top-0 h-screen">{sidebarBody}</div>
            </aside>

            {/* Mobile top bar and drawer */}
            <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-[#0e1d1c] px-4 text-white lg:hidden">
                <button
                    type="button"
                    aria-label="Open navigation"
                    onClick={() => setOpen(true)}
                    className="rounded-lg p-2 hover:bg-white/10"
                >
                    <Menu className="h-5 w-5" />
                </button>
                <span className="text-sm font-semibold">Afritouch Admin</span>
                <span className="rounded-full bg-white/12 px-2.5 py-1 text-[11px] font-medium">
                    {ROLE_LABELS[role]}
                </span>
            </div>
            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        type="button"
                        aria-label="Close navigation"
                        onClick={() => setOpen(false)}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <div className="relative h-full w-72 max-w-[85vw] shadow-2xl">
                        {sidebarBody}
                    </div>
                </div>
            )}
        </>
    );
}
