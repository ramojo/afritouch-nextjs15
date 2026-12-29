import { NextRequest, NextResponse } from "next/server";
import { createPackage, listPackages } from "@/lib/packages";
import { authorizeApi } from "@/lib/auth/guards";
import { recordAudit } from "@/lib/audit";
import { PackageInput } from "@/app/types/package";

export async function GET(req: NextRequest) {
    const auth = await authorizeApi("packages:read", req);
    if (!auth.ok) return auth.response;
    const packages = await listPackages();
    return NextResponse.json(packages);
}

export async function POST(req: NextRequest) {
    const auth = await authorizeApi("packages:write", req);
    if (!auth.ok) return auth.response;
    let body: Partial<PackageInput>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    try {
        const created = await createPackage(body as PackageInput);
        await recordAudit(auth.session, {
            action: "package.created",
            targetType: "package",
            targetId: created.id,
            summary: `Created package "${created.name}" (${created.price || "no price"})`,
            changes: { price: { after: created.price }, name: { after: created.name } },
        });
        return NextResponse.json(created, { status: 201 });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to create";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}
