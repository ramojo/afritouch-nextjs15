import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { submitQuote, type SubmissionDeps } from "@/lib/quote-submission";
import type { QuoteInput } from "@/app/types/quote";

const input: QuoteInput = {
    name: "Jane Doe",
    email: "jane@example.com",
    phone: "+254700000000",
    guestCount: 60,
    eventDate: "2026-12-31",
    location: "Nairobi",
    packageName: "Gold",
};

function deps(overrides: Partial<SubmissionDeps> = {}) {
    const calls = {
        saves: 0,
        emails: 0,
        fallbacks: 0,
        alerts: [] as string[],
    };
    const d: SubmissionDeps = {
        async saveQuote() {
            calls.saves++;
            return { id: "q-1", estimatedTotal: 120000 };
        },
        async sendStaffEmail() {
            calls.emails++;
        },
        async saveFallback(record) {
            calls.fallbacks++;
            return { reference: record.reference, location: "/tmp/fallback.jsonl" };
        },
        async sendAlert(alert) {
            calls.alerts.push(alert.severity);
            return { delivered: true, channels: ["webhook"] };
        },
        retryDelays: [1, 1],
        wait: async () => {},
        ...overrides,
    };
    return { d, calls };
}

describe("quote submission failure cases", () => {
    it("saves to primary store and emails staff on the happy path", async () => {
        const { d, calls } = deps();
        const result = await submitQuote(input, d);
        assert.equal(result.status, "saved");
        assert.equal(result.savedId, "q-1");
        assert.equal(calls.saves, 1);
        assert.equal(calls.emails, 1);
        assert.equal(calls.fallbacks, 0);
        assert.deepEqual(calls.alerts, []);
    });

    it("alerts staff when primary save succeeds but notification email fails", async () => {
        const { d, calls } = deps({
            sendStaffEmail: async () => {
                calls.emails++;
                throw new Error("SMTP down");
            },
        });
        const result = await submitQuote(input, d);
        assert.equal(result.status, "saved");
        assert.equal(result.emailSent, false);
        assert.match(result.warning ?? "", /saved/);
        assert.deepEqual(calls.alerts, ["warning"]);
        assert.equal(calls.fallbacks, 0);
    });

    it("retries primary save, then stores fallback, emails staff and fires critical alert", async () => {
        const { d, calls } = deps({
            async saveQuote() {
                calls.saves++;
                throw new Error("DB unavailable");
            },
        });
        const result = await submitQuote(input, d);
        assert.equal(result.status, "fallback");
        assert.equal(calls.saves, 3);
        assert.equal(calls.fallbacks, 1);
        assert.equal(calls.emails, 1);
        assert.deepEqual(calls.alerts, ["critical"]);
        if (result.status === "fallback") {
            assert.ok(result.reference);
            assert.equal(result.emailSent, true);
        }
    });

    it("still delivers by staff email when the fallback file also fails", async () => {
        const { d, calls } = deps({
            async saveQuote() {
                calls.saves++;
                throw new Error("DB unavailable");
            },
            async saveFallback() {
                calls.fallbacks++;
                throw new Error("read-only filesystem");
            },
        });
        const result = await submitQuote(input, d);
        assert.equal(result.status, "fallback");
        assert.equal(calls.emails, 1);
        assert.deepEqual(calls.alerts, ["critical"]);
    });

    it("reports failure with a support reference when every copy fails", async () => {
        const { d, calls } = deps({
            async saveQuote() {
                calls.saves++;
                throw new Error("DB unavailable");
            },
            async saveFallback() {
                calls.fallbacks++;
                throw new Error("disk full");
            },
            async sendStaffEmail() {
                calls.emails++;
                throw new Error("SMTP down");
            },
        });
        const result = await submitQuote(input, d);
        assert.equal(result.status, "failed");
        if (result.status === "failed") {
            assert.ok(result.reference);
            assert.match(result.reason, /DB unavailable/);
        }
        assert.deepEqual(calls.alerts, ["critical"]);
    });

    it("recovers on retry when the database comes back mid-attempt", async () => {
        const { d, calls } = deps({
            async saveQuote() {
                calls.saves++;
                if (calls.saves === 1) throw new Error("transient");
                return { id: "q-recovered", estimatedTotal: null };
            },
        });
        const result = await submitQuote(input, d);
        assert.equal(result.status, "saved");
        assert.equal(calls.saves, 2);
        assert.equal(calls.fallbacks, 0);
        assert.deepEqual(calls.alerts, []);
    });
});
