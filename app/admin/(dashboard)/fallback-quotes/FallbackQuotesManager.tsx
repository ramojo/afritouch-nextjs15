"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, RotateCcw, Trash2 } from "lucide-react";
import type { FallbackQuoteRecord } from "@/lib/fallback-quotes";

export default function FallbackQuotesManager({
    initialRecords,
}: {
    initialRecords: FallbackQuoteRecord[];
}) {
    const router = useRouter();
    const [records, setRecords] = useState(initialRecords);
    const [busy, setBusy] = useState<string | null>(null);
    const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

    async function act(record: FallbackQuoteRecord, action: "restore" | "dismiss") {
        if (
            action === "dismiss" &&
            !confirm(`Dismiss recovered quote for ${record.input.name}?`)
        ) {
            return;
        }
        setBusy(record.reference);
        setNotice(null);
        try {
            const res = await fetch(
                `/api/admin/fallback-quotes/${encodeURIComponent(record.reference)}`,
                { method: action === "restore" ? "POST" : "DELETE" },
            );
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.error || "Action failed");
            setRecords((prev) => prev.filter((r) => r.reference !== record.reference));
            setNotice({
                kind: "ok",
                text:
                    action === "restore"
                        ? `Restored quote for ${record.input.name}.`
                        : `Dismissed recovered quote for ${record.input.name}.`,
            });
            router.refresh();
        } catch (err) {
            setNotice({
                kind: "error",
                text: err instanceof Error ? err.message : "Action failed",
            });
        } finally {
            setBusy(null);
        }
    }

    if (records.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card p-12 text-center">
                <CheckCircle2 className="h-8 w-8 text-primary" />
                <p className="font-medium">Recovery queue is empty</p>
                <p className="text-sm text-muted-foreground">
                    No quotes are waiting to be restored. Failed quote submissions land
                    here automatically so nothing is lost.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {notice && (
                <div
                    className={`rounded-lg px-4 py-3 text-sm ${
                        notice.kind === "ok"
                            ? "bg-primary/10 text-primary"
                            : "bg-destructive/10 text-destructive"
                    }`}
                >
                    {notice.text}
                </div>
            )}
            <div className="rounded-xl border bg-card shadow-sm divide-y">
                {records.map((r) => (
                    <div key={r.reference} className="p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                                    <span className="font-semibold">{r.input.name}</span>
                                    <span className="text-xs text-muted-foreground">
                                        {r.input.email} · {r.input.phone}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {r.input.packageName || "Custom Menu"} ·{" "}
                                    {r.input.guestCount} guests · {r.input.eventDate} ·{" "}
                                    {r.input.location}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Received {new Date(r.receivedAt).toLocaleString("en-KE")} ·
                                    Ref <code>{r.reference.slice(0, 8)}</code> · Staff email:{" "}
                                    <strong>
                                        {r.recovery?.emailSent ? "sent" : "not sent"}
                                    </strong>
                                </p>
                                {r.input.notes && (
                                    <p className="mt-2 rounded-md bg-muted/60 p-2 text-xs text-muted-foreground">
                                        {r.input.notes}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={busy === r.reference}
                                    onClick={() => act(r, "restore")}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    Restore
                                </button>
                                <button
                                    type="button"
                                    disabled={busy === r.reference}
                                    onClick={() => act(r, "dismiss")}
                                    className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted disabled:opacity-50"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
