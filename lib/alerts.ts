import { getTransport, QUOTE_FROM, QUOTE_TO } from "@/lib/mailer";

export interface AlertInput {
    severity: "critical" | "warning";
    title: string;
    detail: string;
    reference?: string;
}

export interface AlertResult {
    delivered: boolean;
    channels: string[];
}

/**
 * Operational alerting for quote delivery failures. Sends to the configured
 * webhook (Slack-compatible) and/or alert mailbox, and always writes a
 * structured line to server logs so host-level log alerts can fire too.
 * Alerting never throws — a broken alert channel must not lose the quote.
 */
export async function sendAlert(alert: AlertInput): Promise<AlertResult> {
    const line = `[ALERT:${alert.severity.toUpperCase()}] ${alert.title}${
        alert.reference ? ` [ref=${alert.reference}]` : ""
    } :: ${alert.detail}`;
    console.error(line);

    const channels: string[] = [];
    const webhook = process.env.ALERT_WEBHOOK_URL;
    if (webhook) {
        try {
            const res = await fetch(webhook, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    text: `${alert.severity === "critical" ? "🚨" : "⚠️"} *${alert.title}*${
                        alert.reference ? ` (${alert.reference})` : ""
                    }\n${alert.detail}`,
                    severity: alert.severity,
                    reference: alert.reference ?? null,
                }),
                signal: AbortSignal.timeout(5000),
            });
            if (!res.ok) {
                console.error("[alerts] Webhook returned", res.status);
            } else {
                channels.push("webhook");
            }
        } catch (err) {
            console.error("[alerts] Webhook failed:", err);
        }
    }

    const alertTo = process.env.ALERT_TO;
    if (alertTo) {
        try {
            const transport = getTransport();
            if (transport) {
                await transport.sendMail({
                    from: `"AfriTouch Alerts" <${QUOTE_FROM}>`,
                    to: alertTo,
                    subject: `[AfriTouch ${alert.severity.toUpperCase()}] ${alert.title}`,
                    text: `${alert.title}\n${alert.reference ? `Reference: ${alert.reference}\n` : ""}\n${alert.detail}\n\nPrimary staff inbox: ${QUOTE_TO}`,
                });
                channels.push("email");
            }
        } catch (err) {
            console.error("[alerts] Alert email failed:", err);
        }
    }

    return { delivered: channels.length > 0 || !webhook && !alertTo, channels };
}
