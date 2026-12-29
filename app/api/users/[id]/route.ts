import { NextRequest, NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth/guards";
import { buildChanges, recordAudit } from "@/lib/audit";
import { deleteUser, getUser, Role, updateUser } from "@/lib/users";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: Ctx) {
    const auth = await authorizeApi("users:read", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    const u = await getUser(id);
    if (!u) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(u);
}

export async function PUT(req: NextRequest, ctx: Ctx) {
    const auth = await authorizeApi("users:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    const before = await getUser(id);
    const body = await req.json().catch(() => ({}));
    const update: { role?: Role; password?: string } = {};
    if (body?.role === "viewer" || body?.role === "admin" || body?.role === "superadmin") {
        update.role = body.role;
    }
    if (typeof body?.password === "string" && body.password.length > 0) {
        update.password = body.password;
    }
    try {
        const updated = await updateUser(id, update);
        if (!updated) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        const changes: Record<string, { before?: unknown; after?: unknown }> =
            buildChanges(before, updated) ?? {};
        if (update.password) changes.password = { before: "[set]", after: "[reset]" };
        await recordAudit(auth.session, {
            action: update.password ? "user.password.reset" : "user.role.updated",
            targetType: "user",
            targetId: id,
            summary: `Updated "${updated.username}" (${
                update.role ? `role → ${updated.role}` : "password reset"
            })`,
            changes: Object.keys(changes).length ? changes : null,
        });
        return NextResponse.json(updated);
    } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to update";
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
    const auth = await authorizeApi("users:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await ctx.params;
    if (auth.session.userId === id) {
        return NextResponse.json(
            { error: "You cannot delete your own account" },
            { status: 400 },
        );
    }
    const before = await getUser(id);
    try {
        const ok = await deleteUser(id);
        if (!ok) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        await recordAudit(auth.session, {
            action: "user.deleted",
            targetType: "user",
            targetId: id,
            summary: `Deleted ${before?.role ?? ""} account "${before?.username ?? id}"`,
            changes: buildChanges(before, null),
        });
        return NextResponse.json({ ok: true });
    } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to delete";
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}
