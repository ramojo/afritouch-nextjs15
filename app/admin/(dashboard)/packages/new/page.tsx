import Link from "next/link";
import { requirePagePermission } from "@/lib/auth/guards";
import PackageForm from "../../PackageForm";

export const dynamic = "force-dynamic";

export default async function NewPackagePage() {
    await requirePagePermission("packages:read");
    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/admin"
                    className="text-sm text-muted-foreground hover:underline"
                >
                    ← Back to packages
                </Link>
                <h1 className="text-3xl font-serif font-bold text-primary mt-2">
                    New package
                </h1>
            </div>
            <PackageForm mode="new" />
        </div>
    );
}
