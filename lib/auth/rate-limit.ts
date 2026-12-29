/**
 * Best-effort in-memory throttle for failed local logins. Process-local only,
 * so it complement (not replace) upstream rate limiting on serverless hosts.
 */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;

const failures = new Map<string, number[]>();

export function clientKey(req: Request): string {
    const forwarded = req.headers.get("x-forwarded-for");
    return forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export function isLoginThrottled(key: string): boolean {
    const now = Date.now();
    const times = (failures.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    failures.set(key, times);
    return times.length >= MAX_FAILURES;
}

export function recordFailedLogin(key: string): void {
    const now = Date.now();
    const times = (failures.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    times.push(now);
    failures.set(key, times);
}

export function clearFailedLogins(key: string): void {
    failures.delete(key);
}
