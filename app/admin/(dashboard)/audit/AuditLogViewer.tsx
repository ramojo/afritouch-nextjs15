"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { AuditEntry } from "@/lib/audit-types";

const ACTION_FILTERS = [
    { value: "", label: "All actions" },
    { value: "price", label: "Price changes" },
    { value: "quote", label: "Quotes" },
    { value: "user", label: "Users" },
    { value: "auth", label: "Sign-ins" },
    { value: "package", label: "Packages" },
    { value: "menu_item", label: "Menu items" },
];

function ChangePills({ changes }: { changes: AuditEntry["changes"] }) {
    if (!changes || !Object.keys(changes).length) return null;
    return (
        <div className="mt-2 flex flex-wrap gap-1.5">
            {Object.entries(changes).map(([field, diff]) => (
                <span
                    key={field}
                    className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-2 py-0.5 text-[11px] font-mono text-muted-foreground"
                >
                    <span className="font-semibold text-foreground">{field}</span>
                    <span>{formatValue(diff?.before)}</span>
                    <span aria-hidden>→</span>
                    <span className="font-semibold text-foreground">
                        {formatValue(diff?.after)}
                    </span>
                </span>
            ))}
        </div>
    );
}

function formatValue(v: unknown): string {
    if (v === undefined || v === null) return "—";
    if (typeof v === "object") return JSON.stringify(v).slice(0, 80);
    return String(v).slice(0, 80);
}

export default function AuditLogViewer({ initialLogs }: { initialLogs: AuditEntry[] }) {
    const [filter, setFilter] = useState("");
    const [query, setQuery] = useState("");

    const logs = useMemo(() => {
        return initialLogs.filter((entry) => {
            if (filter && !entry.action.includes(filter)) return false;
            if (!query.trim()) return true;
            const q = query.toLowerCase();
            return [entry.actorName, entry.summary, entry.targetType, entry.action, entry.targetId]
                .join(" ")
                .toLowerCase()
                .includes(q);
        });
    }, [initialLogs, filter, query]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-sm">
                <div className="flex flex-wrap gap-1.5">
                    {ACTION_FILTERS.map((f) => (
                        <button
                            key={f.value}
                            type="button"
                            onClick={() => setFilter(f.value)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                                filter === f.value
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-muted"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
                <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search actor, action, target..."
                    className="ml-auto w-full rounded-lg border bg-background px-3 py-1.5 text-sm sm:w-64"
                />
            </div>

            {logs.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-card p-12 text-center text-sm text-muted-foreground">
                    <ShieldCheck className="h-7 w-7 text-primary" />
                    No matching audit entries.
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">When</th>
                                <th className="px-4 py-3 font-medium">Actor</th>
                                <th className="px-4 py-3 font-medium">Action</th>
                                <th className="px-4 py-3 font-medium">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {logs.map((entry) => (
                                <tr key={entry.id} className="align-top hover:bg-muted/20">
                                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                                        {new Date(entry.createdAt).toLocaleString("en-KE")}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        <p className="font-medium">{entry.actorName}</p>
                                        <p className="text-xs capitalize text-muted-foreground">
                                            {entry.actorRole}
                                        </p>
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3">
                                        <code className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                            {entry.action}
                                        </code>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {entry.targetType}
                                            {entry.targetId ? ` · ${entry.targetId.slice(0, 8)}` : ""}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        {entry.summary && <p>{entry.summary}</p>}
                                        <ChangePills changes={entry.changes} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
