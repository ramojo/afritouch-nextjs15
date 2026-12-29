import { requirePagePermission } from "@/lib/auth/guards";
import { listAuditLogs } from "@/lib/audit";
import AuditLogViewer from "./AuditLogViewer";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
    await requirePagePermission("audit:read");
    const logs = await listAuditLogs({ limit: 200 });

    return (
        <div className="space-y-6">
            <div>
                <p className="eyebrow">Accountability</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">Audit Log</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Who changed what — every sign-in, price edit, quote costing change,
                    user update and recovery action, with before/after values.
                </p>
            </div>
            <AuditLogViewer initialLogs={logs} />
        </div>
    );
}
