import { requirePagePermission } from "@/lib/auth/guards";
import { listFallbackQuotes } from "@/lib/fallback-quotes";
import FallbackQuotesManager from "./FallbackQuotesManager";

export const dynamic = "force-dynamic";

export default async function FallbackQuotesPage() {
    await requirePagePermission("quotes:read");
    const records = await listFallbackQuotes();

    return (
        <div className="space-y-6">
            <div>
                <p className="eyebrow">Recovery queue</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                    Recovered Quotes
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Quotes saved here when the primary database was unavailable.
                    Restore them into the main quote list once storage is healthy,
                    or dismiss them if staff already handled the email copy.
                </p>
            </div>
            <FallbackQuotesManager initialRecords={records} />
        </div>
    );
}
