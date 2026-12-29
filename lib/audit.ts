import storage from "@/lib/storage";
import type { SessionPayload } from "@/lib/auth/types";
import type { AuditEntry, AuditFieldChange, AuditLogInput } from "@/lib/audit-types";

export type { AuditEntry, AuditFieldChange, AuditLogInput };

const REDACTED_KEYS = new Set([
    "password",
    "passwordHash",
    "password_hash",
    "salt",
    "token",
    "session",
    "secret",
]);

/** Keys whose change is especially sensitive (prices, roles, contact data). */
const SENSITIVE_KEYS = new Set([
    "price",
    "pricePerPerson",
    "price_per_person",
    "unitPrice",
    "estimatedTotal",
    "role",
    "email",
    "phone",
    "status",
]);

function sanitize(value: unknown, key: string): unknown {
    if (REDACTED_KEYS.has(key)) return "[redacted]";
    if (value == null || typeof value !== "object") return value;
    if (Array.isArray(value)) {
        return value.map((item) => sanitize(item, key));
    }
    return Object.fromEntries(
        Object.entries(value as Record<string, unknown>).map(([k, v]) => [
            k,
            sanitize(v, k),
        ]),
    );
}

/**
 * Compute a before/after diff of the supplied objects. Only changed fields are
 * returned; passwords and tokens are never recorded.
 */
export function buildChanges(
    before: Record<string, unknown> | null | undefined,
    after: Record<string, unknown> | null | undefined,
): Record<string, AuditFieldChange> | null {
    const b = before ?? {};
    const a = after ?? {};
    const keys = new Set([...Object.keys(b), ...Object.keys(a)]);
    const changes: Record<string, AuditFieldChange> = {};

    for (const key of keys) {
        if (REDACTED_KEYS.has(key)) continue;
        const prev = sanitize(b[key], key);
        const next = sanitize(a[key], key);
        if (JSON.stringify(prev) === JSON.stringify(next)) continue;
        changes[key] = { before: prev, after: next };
    }

    return Object.keys(changes).length ? changes : null;
}

export function isSensitiveChange(changes: Record<string, AuditFieldChange> | null): boolean {
    if (!changes) return false;
    return Object.keys(changes).some((k) => SENSITIVE_KEYS.has(k));
}

export function actorFromSession(session: SessionPayload | null): AuditLogInput {
    return {
        actorId: session?.userId ?? "anonymous",
        actorName: session?.username ?? "System",
        actorRole: session?.role ?? "system",
        action: "",
        targetType: "",
    };
}

/**
 * Append an audit entry. Logging must never break the operation it records,
 * so storage errors are caught and surfaced to server logs only.
 */
export async function recordAudit(
    session: SessionPayload | null,
    input: {
        action: string;
        targetType: string;
        targetId?: string | null;
        summary?: string;
        changes?: Record<string, AuditFieldChange> | null;
        metadata?: Record<string, unknown> | null;
    },
): Promise<void> {
    try {
        const actor = actorFromSession(session);
        await storage.auditLogs.create({
            ...actor,
            action: input.action,
            targetType: input.targetType,
            targetId: input.targetId ?? null,
            summary: input.summary ?? "",
            changes: input.changes ?? null,
            metadata: input.metadata ?? null,
        });
    } catch (err) {
        console.error("[audit] Failed to record audit entry:", input.action, err);
    }
}

export async function listAuditLogs(opts?: {
    limit?: number;
    offset?: number;
    action?: string;
    actorId?: string;
}): Promise<AuditEntry[]> {
    return storage.auditLogs.list(opts);
}
