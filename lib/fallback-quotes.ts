import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { QuoteInput } from "@/app/types/quote";

/**
 * Independent, append-only recovery store for quotes that could not be written
 * to the primary database. It lives on the local filesystem (or a path set via
 * FALLBACK_QUOTES_FILE) so a Postgres outage cannot take it down with it.
 *
 * Each line is a self-contained JSON record. Appending a single line avoids
 * whole-file rewrites, so a crash mid-write cannot corrupt earlier quotes.
 */
export interface FallbackQuoteRecord {
    reference: string;
    receivedAt: string;
    reason: string;
    input: QuoteInput;
    recovery: {
        file?: string;
        emailSent?: boolean;
        alertChannels?: string[];
    };
}

export function fallbackFilePath(): string {
    return (
        process.env.FALLBACK_QUOTES_FILE ||
        path.join(process.cwd(), "data", "fallback-quotes.jsonl")
    );
}

function isRecord(value: unknown): value is FallbackQuoteRecord {
    return (
        typeof value === "object" &&
        value !== null &&
        typeof (value as FallbackQuoteRecord).reference === "string" &&
        typeof (value as FallbackQuoteRecord).input === "object" &&
        (value as FallbackQuoteRecord).input !== null
    );
}

async function readRecords(): Promise<FallbackQuoteRecord[]> {
    const file = fallbackFilePath();
    let raw: string;
    try {
        raw = await fs.readFile(/*turbopackIgnore: true*/ file, "utf8");
    } catch (err: unknown) {
        if (
            typeof err === "object" &&
            err !== null &&
            "code" in err &&
            (err as { code?: string }).code === "ENOENT"
        ) {
            return [];
        }
        throw err;
    }
    const records: FallbackQuoteRecord[] = [];
    for (const line of raw.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
            const parsed: unknown = JSON.parse(trimmed);
            if (isRecord(parsed)) records.push(parsed);
        } catch {
            // Skip a torn line without discarding any other recovered quote.
            console.error("[fallback-quotes] Skipping corrupt line in", file);
        }
    }
    return records;
}

async function rewriteRecords(records: FallbackQuoteRecord[]): Promise<void> {
    const file = fallbackFilePath();
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${crypto.randomBytes(6).toString("hex")}.tmp`;
    const contents = records.map((r) => JSON.stringify(r)).join("\n") + "\n";
    await fs.writeFile(tmp, contents, "utf8");
    await fs.rename(tmp, file);
}

export async function appendFallbackQuote(
    record: Omit<FallbackQuoteRecord, "recovery"> & {
        recovery?: FallbackQuoteRecord["recovery"];
    },
): Promise<{ reference: string; location: string }> {
    const file = fallbackFilePath();
    await fs.mkdir(path.dirname(file), { recursive: true });
    const full: FallbackQuoteRecord = {
        ...record,
        recovery: record.recovery ?? { file },
    };
    await fs.appendFile(file, `${JSON.stringify(full)}\n`, "utf8");
    return { reference: full.reference, location: file };
}

/** Update recovery metadata without rewriting the quote itself. */
export async function annotateFallbackQuote(
    reference: string,
    patch: Partial<FallbackQuoteRecord["recovery"]>,
): Promise<void> {
    const records = await readRecords();
    const idx = records.findIndex((r) => r.reference === reference);
    if (idx === -1) return;
    records[idx] = {
        ...records[idx],
        recovery: { ...records[idx].recovery, ...patch },
    };
    await rewriteRecords(records);
}

export async function listFallbackQuotes(): Promise<FallbackQuoteRecord[]> {
    const records = await readRecords();
    return records.sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
}

export async function getFallbackQuote(
    reference: string,
): Promise<FallbackQuoteRecord | null> {
    const records = await readRecords();
    return records.find((r) => r.reference === reference) ?? null;
}

/** Remove a recovered or dismissed quote from the pending recovery queue. */
export async function removeFallbackQuote(reference: string): Promise<boolean> {
    const records = await readRecords();
    const next = records.filter((r) => r.reference !== reference);
    if (next.length === records.length) return false;
    await rewriteRecords(next);
    return true;
}
