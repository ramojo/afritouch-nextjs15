"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";

function LoginForm({ brandPanel }: { brandPanel?: React.ReactNode }) {
    const router = useRouter();
    const search = useSearchParams();
    const next = search.get("next") || "/admin";

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function onSubmit(e: FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
            const res = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ username, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.error || "Login failed");
            }
            router.push(next);
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="flex min-h-screen bg-background">
            {brandPanel}
            <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
                <div className="w-full max-w-sm">
                    <div className="mb-8 lg:hidden">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-xs font-bold text-white">
                            AT
                        </span>
                    </div>
                    <p className="eyebrow">Staff access</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                        Sign in to your console
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Use your assigned staff credentials to continue.
                    </p>

                    <form onSubmit={onSubmit} className="surface-elevated mt-8 space-y-5 p-7">
                        <div className="space-y-2">
                            <label htmlFor="username" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Username
                            </label>
                            <div className="relative">
                                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                <input
                                    id="username"
                                    type="text"
                                    autoFocus
                                    autoComplete="username"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="admin-input pl-10"
                                    placeholder="your.username"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Password
                            </label>
                            <div className="relative">
                                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="admin-input pl-10 pr-10"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-muted"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={busy}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-60"
                        >
                            {busy ? "Signing in..." : "Sign in"}
                            {!busy && <ArrowRight className="h-4 w-4" />}
                        </button>
                    </form>
                    <p className="mt-6 text-center text-xs text-muted-foreground">
                        Need access? Ask a superadmin to create your account.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function LocalLoginForm({
    brandPanel,
}: {
    brandPanel?: React.ReactNode;
}) {
    return (
        <Suspense fallback={null}>
            <LoginForm brandPanel={brandPanel} />
        </Suspense>
    );
}
