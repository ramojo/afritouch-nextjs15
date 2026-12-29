import type { Role } from "@/lib/users-types";

/** Shape of a field diff recorded in an audit entry. */
export interface AuditFieldChange {
    before?: unknown;
    after?: unknown;
}

export interface AuditLogInput {
    actorId: string;
    actorName: string;
    actorRole: Role | string;
    action: string;
    targetType: string;
    targetId?: string | null;
    summary?: string;
    changes?: Record<string, AuditFieldChange> | null;
    metadata?: Record<string, unknown> | null;
}

export interface AuditEntry extends Omit<AuditLogInput, "targetId" | "changes" | "metadata"> {
    id: string;
    targetId: string | null;
    changes: Record<string, AuditFieldChange> | null;
    metadata: Record<string, unknown> | null;
    createdAt: string;
}
