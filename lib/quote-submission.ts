import crypto from "crypto";
import type { QuoteInput } from "@/app/types/quote";
import type { AlertInput, AlertResult } from "@/lib/alerts";
import type { FallbackQuoteRecord } from "@/lib/fallback-quotes";

export interface SavedQuote {
    id: string;
    estimatedTotal: number | null;
}

export interface SubmissionDeps {
    /** Primary durable store (Postgres / JSON file) with retries handled here. */
    saveQuote: (input: QuoteInput) => Promise<SavedQuote>;
    /** Staff notification email carrying the complete quote details. */
    sendStaffEmail: (args: {
        input: QuoteInput;
        savedId?: string;
        fallbackReference?: string;
        estimatedTotal: number | null;
    }) => Promise<void>;
    /** Secondary durable store, independent of the primary database. */
    saveFallback: (
        record: Omit<FallbackQuoteRecord, "recovery">,
    ) => Promise<{ reference: string; location: string }>;
    /** Operational alert to on-call staff when anything goes wrong. */
    sendAlert: (alert: AlertInput) => Promise<AlertResult>;
    /** Delays (ms) between retry attempts after the first failure. */
    retryDelays?: number[];
    /** Test hook: skip sleeping between retries. */
    wait?: (ms: number) => Promise<void>;
}

export type SubmissionResult =
    | {
          status: "saved";
          savedId: string;
          emailSent: boolean;
          warning?: string;
      }
    | {
          status: "fallback";
          reference: string;
          location: string;
          emailSent: boolean;
          alertChannels: string[];
      }
    | {
          status: "failed";
          reference: string;
          reason: string;
          alertChannels: string[];
      };

const defaultWait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Submit a quote with a "never lose a quote" guarantee:
 *
 * 1. Try the primary store with retries.
 * 2. On success, email staff; if that fails, alert staff (the quote is safe).
 * 3. If every primary-store retry fails, write the full quote to an independent
 *    fallback store AND email it to staff, then fire a critical alert so the
 *    outage is visible. The customer gets a success response with a reference
 *    as long as at least one durable copy exists.
 * 4. Only if *every* copy fails do we return a failure with the reference for
 *    support follow-up.
 */
export async function submitQuote(
    input: QuoteInput,
    deps: SubmissionDeps,
): Promise<SubmissionResult> {
    const delays = deps.retryDelays ?? [250, 750];
    const wait = deps.wait ?? defaultWait;
    let lastError: unknown;
    let saved: SavedQuote | null = null;

    for (let attempt = 0; attempt <= delays.length; attempt++) {
        try {
            saved = await deps.saveQuote(input);
            break;
        } catch (err) {
            lastError = err;
            console.error(
                `Quote primary save failed (attempt ${attempt + 1}/${delays.length + 1}):`,
                err,
            );
            if (attempt < delays.length) await wait(delays[attempt]);
        }
    }

    // --- Primary store succeeded ---
    if (saved) {
        try {
            await deps.sendStaffEmail({
                input,
                savedId: saved.id,
                estimatedTotal: saved.estimatedTotal,
            });
            return { status: "saved", savedId: saved.id, emailSent: true };
        } catch (err) {
            console.error("Quote staff email failed:", err);
            const alert = await deps.sendAlert({
                severity: "warning",
                title: "Quote saved, staff notification failed",
                detail: `Quote ${saved.id} for ${input.name} (${input.email}) is in the primary store but the notification email failed: ${
                    err instanceof Error ? err.message : String(err)
                }`,
                reference: saved.id,
            });
            void alert;
            return {
                status: "saved",
                savedId: saved.id,
                emailSent: false,
                warning:
                    "Your inquiry was saved, but the notification email could not be sent.",
            };
        }
    }

    // --- Every primary-store retry failed: engage all fallback copies ---
    const reference = crypto.randomUUID();
    const reason = lastError instanceof Error ? lastError.message : String(lastError);
    console.error(
        `Quote ${reference} could not be persisted after ${delays.length + 1} attempts; engaging fallbacks.`,
        lastError,
    );

    let location = "";
    let fallbackStored = false;
    try {
        const fallback = await deps.saveFallback({
            reference,
            receivedAt: new Date().toISOString(),
            reason,
            input,
        });
        location = fallback.location;
        fallbackStored = true;
    } catch (err) {
        console.error("Quote fallback file write failed:", err);
    }

    let emailSent = false;
    try {
        await deps.sendStaffEmail({
            input,
            fallbackReference: reference,
            estimatedTotal: null,
        });
        emailSent = true;
    } catch (err) {
        console.error("Quote fallback staff email failed:", err);
    }

    const alert = await deps.sendAlert({
        severity: "critical",
        title: "Quote primary storage outage — recovery copies engaged",
        detail:
            `Reference: ${reference}\n` +
            `Customer: ${input.name} <${input.email}> | ${input.phone}\n` +
            `Package: ${input.packageName ?? "Custom Menu"} | Guests: ${input.guestCount}\n` +
            `Fallback file: ${fallbackStored ? location : "FAILED"}\n` +
            `Staff email: ${emailSent ? "SENT" : "FAILED"}\n` +
            `Primary error: ${reason}\n` +
            `Review /admin/fallback-quotes to restore once storage recovers.`,
        reference,
    });

    if (fallbackStored || emailSent) {
        return {
            status: "fallback",
            reference,
            location,
            emailSent,
            alertChannels: alert.channels,
        };
    }

    return {
        status: "failed",
        reference,
        reason,
        alertChannels: alert.channels,
    };
}
