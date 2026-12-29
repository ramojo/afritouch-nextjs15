import Link from "next/link";
import { requirePagePermission } from "@/lib/auth/guards";
import UserForm from "../UserForm";

export const dynamic = "force-dynamic";

export default async function NewUserPage() {
    await requirePagePermission("users:read");
    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/admin/users"
                    className="text-sm text-muted-foreground hover:underline"
                >
                    ← Back to users
                </Link>
                <h1 className="text-3xl font-serif font-bold text-primary mt-2">
                    New user
                </h1>
            </div>
            <UserForm mode="new" />
        </div>
    );
}
