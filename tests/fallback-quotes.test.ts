import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import {
    annotateFallbackQuote,
    appendFallbackQuote,
    getFallbackQuote,
    listFallbackQuotes,
    removeFallbackQuote,
} from "@/lib/fallback-quotes";
import type { QuoteInput } from "@/app/types/quote";

const quote: QuoteInput = {
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "+254700000000",
    guestCount: 80,
    eventDate: "2026-12-31",
    location: "Nairobi",
    packageName: "Gold",
};

let dir: string;
let file: string;

beforeEach(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "afritouch-fallback-"));
    file = path.join(dir, "nested", "fallback-quotes.jsonl");
    process.env.FALLBACK_QUOTES_FILE = file;
});

afterEach(async () => {
    delete process.env.FALLBACK_QUOTES_FILE;
    await fs.rm(dir, { recursive: true, force: true });
});

describe("fallback quote recovery store", () => {
    it("appends quotes durably and reads them back", async () => {
        const first = await appendFallbackQuote({
            reference: "ref-1",
            receivedAt: "2026-01-01T10:00:00.000Z",
            reason: "connection refused",
            input: quote,
        });
        const second = await appendFallbackQuote({
            reference: "ref-2",
            receivedAt: "2026-01-02T10:00:00.000Z",
            reason: "timeout",
            input: { ...quote, name: "John" },
        });

        assert.equal(first.location, file);
        assert.equal((await listFallbackQuotes()).length, 2);
        assert.equal((await listFallbackQuotes())[0].reference, "ref-2");
        assert.equal((await getFallbackQuote("ref-1"))?.input.name, "Jane Doe");
        assert.equal(second.reference, "ref-2");
    });

    it("annotates recovery channels without losing other quotes", async () => {
        await appendFallbackQuote({
            reference: "ref-1",
            receivedAt: "2026-01-01T10:00:00.000Z",
            reason: "outage",
            input: quote,
        });
        await appendFallbackQuote({
            reference: "ref-2",
            receivedAt: "2026-01-02T10:00:00.000Z",
            reason: "outage",
            input: quote,
        });
        await annotateFallbackQuote("ref-1", {
            emailSent: true,
            alertChannels: ["webhook"],
        });
        const rec = await getFallbackQuote("ref-1");
        assert.equal(rec?.recovery.emailSent, true);
        assert.deepEqual(rec?.recovery.alertChannels, ["webhook"]);
        assert.equal((await listFallbackQuotes()).length, 2);
    });

    it("survives a torn line without discarding valid quotes", async () => {
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(
            file,
            '{"reference":"good","receivedAt":"2026-01-01T00:00:00Z","reason":"x","input":{"name":"A"}}\n{"reference":"tor\n',
            "utf8",
        );
        const all = await listFallbackQuotes();
        assert.equal(all.length, 1);
        assert.equal(all[0].reference, "good");
    });

    it("removes a recovered quote", async () => {
        await appendFallbackQuote({
            reference: "ref-1",
            receivedAt: "2026-01-01T10:00:00.000Z",
            reason: "outage",
            input: quote,
        });
        assert.equal(await removeFallbackQuote("ref-1"), true);
        assert.equal(await removeFallbackQuote("ref-1"), false);
        assert.equal((await listFallbackQuotes()).length, 0);
    });
});
