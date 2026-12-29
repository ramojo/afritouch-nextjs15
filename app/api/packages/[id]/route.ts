import { NextRequest, NextResponse } from "next/server";
import { deletePackage, getPackage, updatePackage } from "@/lib/packages";
import { authorizeApi } from "@/lib/auth/guards";
import { buildChanges, recordAudit } from "@/lib/audit";
import { PackageInput } from "@/app/types/package";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
    const auth = await authorizeApi("packages:read", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    const pkg = await getPackage(id);
    if (!pkg) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(pkg);
}

export async function PUT(req: NextRequest, ctx: RouteContext) {
    const auth = await authorizeApi("packages:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    const before = await getPackage(id);
    let body: Partial<PackageInput>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    try {
        const updated = await updatePackage(id, body as PackageInput);
        if (!updated) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        const changes = buildChanges(
            before as unknown as Record<string, unknown>,
            updated as unknown as Record<string, unknown>,
        );
        await recordAudit(auth.session, {
            action: changes?.price ? "package.price.updated" : "package.updated",
            targetType: "package",
            targetId: id,
            summary: `Updated package "${updated.name}"`,
            changes,
        });
        return NextResponse.json(updated);
    } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to update";
        return NextResponse.json({ error: message }, { status: 400 });
    }
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
    const auth = await authorizeApi("packages:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    const before = await getPackage(id);
    const ok = await deletePackage(id);
    if (!ok) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await recordAudit(auth.session, {
        action: "package.deleted",
        targetType: "package",
        targetId: id,
        summary: `Deleted package "${before?.name ?? id}"`,
        changes: buildChanges(
            before as unknown as Record<string, unknown>,
            null,
        ),
    });
    return NextResponse.json({ ok: true });
}
