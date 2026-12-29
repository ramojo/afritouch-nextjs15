import { NextRequest, NextResponse } from "next/server";
import { getMenuItem, updateMenuItem, deleteMenuItem } from "@/lib/menu-items";
import {
    MenuItemPatch,
    MENU_CATEGORIES,
    MenuCategory,
    isMenuIconKey,
} from "@/app/types/menu";
import { authorizeApi } from "@/lib/auth/guards";
import { buildChanges, recordAudit } from "@/lib/audit";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
    const { id } = await params;
    const item = await getMenuItem(id);
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
}

export async function PUT(req: NextRequest, { params }: Ctx) {
    const auth = await authorizeApi("menu:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const before = await getMenuItem(id);
    let body: Partial<MenuItemPatch>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    if (
        body.category !== undefined &&
        !MENU_CATEGORIES.includes(body.category as MenuCategory)
    ) {
        return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }
    if (body.iconKey !== undefined && !isMenuIconKey(body.iconKey)) {
        return NextResponse.json({ error: "Invalid icon choice" }, { status: 400 });
    }
    if (
        body.pricePerPerson !== undefined &&
        (!Number.isInteger(body.pricePerPerson) || body.pricePerPerson < 0)
    ) {
        return NextResponse.json(
            { error: "Price per person must be a whole positive number" },
            { status: 400 },
        );
    }
    const updated = await updateMenuItem(id, body as MenuItemPatch);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const changes = buildChanges(
        before as unknown as Record<string, unknown>,
        updated as unknown as Record<string, unknown>,
    );
    await recordAudit(auth.session, {
        action: changes?.pricePerPerson ? "menu_item.price.updated" : "menu_item.updated",
        targetType: "menu_item",
        targetId: id,
        summary: `Updated "${updated.name}"${
            changes?.pricePerPerson
                ? ` (KES ${before?.pricePerPerson ?? "—"} → KES ${updated.pricePerPerson})`
                : ""
        }`,
        changes,
    });
    return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
    const auth = await authorizeApi("menu:write", req);
    if (!auth.ok) return auth.response;
    const { id } = await params;
    const before = await getMenuItem(id);
    const ok = await deleteMenuItem(id);
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await recordAudit(auth.session, {
        action: "menu_item.deleted",
        targetType: "menu_item",
        targetId: id,
        summary: `Deleted "${before?.name ?? id}"`,
        changes: buildChanges(
            before as unknown as Record<string, unknown>,
            null,
        ),
    });
    return NextResponse.json({ ok: true });
}
