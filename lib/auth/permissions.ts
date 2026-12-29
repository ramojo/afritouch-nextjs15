import type { Role } from "@/lib/users-types";

/**
 * Fine-grained admin permissions. Every admin page and mutating API route
 * checks one of these on the server — the proxy check is only an optimistic
 * first line of defence.
 */
export const PERMISSIONS = [
    "admin:access",
    "packages:read",
    "packages:write",
    "menu:read",
    "menu:write",
    "quotes:read",
    "quotes:write",
    "upload:write",
    "users:read",
    "users:write",
    "audit:read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
    // Read-only access to the catalogue, no customer PII or price changes.
    viewer: ["admin:access", "packages:read", "menu:read"],
    // Day-to-day staff: manage packages, menu prices and customer quotes.
    admin: [
        "admin:access",
        "packages:read",
        "packages:write",
        "menu:read",
        "menu:write",
        "quotes:read",
        "quotes:write",
        "upload:write",
    ],
    // Full control: staff accounts and the audit trail on top of admin.
    superadmin: [
        "admin:access",
        "packages:read",
        "packages:write",
        "menu:read",
        "menu:write",
        "quotes:read",
        "quotes:write",
        "upload:write",
        "users:read",
        "users:write",
        "audit:read",
    ],
};

export function isRole(value: unknown): value is Role {
    return value === "viewer" || value === "admin" || value === "superadmin";
}

export function hasPermission(role: Role, permission: Permission): boolean {
    return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function permissionsForRole(role: Role): readonly Permission[] {
    return ROLE_PERMISSIONS[role] ?? [];
}

export const ROLE_LABELS: Record<Role, string> = {
    viewer: "Viewer",
    admin: "Admin",
    superadmin: "Superadmin",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
    viewer: "Can view packages and the menu catalogue. No price or quote changes.",
    admin: "Can manage packages, menu prices, images and customer quotes.",
    superadmin: "Full access, including user accounts and the audit log.",
};
