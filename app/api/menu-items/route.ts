import { NextRequest, NextResponse } from "next/server";
import {
    listMenuItems,
    createMenuItem,
    bulkCreateMenuItems,
    clearAllMenuItems,
} from "@/lib/menu-items";
import { listPackages } from "@/lib/packages";
import { catalogFromPackages } from "@/lib/menu-catalog";
import {
    MenuItemInput,
    MENU_CATEGORIES,
    isMenuIconKey,
} from "@/app/types/menu";
import { authorizeApi } from "@/lib/auth/guards";
import { recordAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") ?? undefined;
    const activeParam = searchParams.get("active");
    const needsCostingParam = searchParams.get("needsCosting");

    const active =
        activeParam === "true" ? true : activeParam === "false" ? false : undefined;
    const needsCosting =
        needsCostingParam === "true"
            ? true
            : needsCostingParam === "false"
              ? false
              : undefined;

    const items = await listMenuItems({ category, active, needsCosting });
    return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
    const auth = await authorizeApi("menu:write", req);
    if (!auth.ok) return auth.response;
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    // Special actions: seed from packages or clear all
    if (action === "seed") {
        const packages = await listPackages();
        const catalog = catalogFromPackages(packages);
        const count = await bulkCreateMenuItems(catalog);
        await recordAudit(auth.session, {
            action: "menu_items.seeded",
            targetType: "menu_item",
            summary: `Seeded ${count} menu items from packages`,
            metadata: { count },
        });
        return NextResponse.json({ seeded: count });
    }
    if (action === "clear") {
        const count = await clearAllMenuItems();
        await recordAudit(auth.session, {
            action: "menu_items.cleared",
            targetType: "menu_item",
            summary: `Cleared ${count} menu items`,
            metadata: { count },
        });
        return NextResponse.json({ cleared: count });
    }

    // Regular create
    let body: Partial<MenuItemInput>;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    if (!body.name?.trim()) {
        return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    if (!body.category || !MENU_CATEGORIES.includes(body.category as never)) {
        return NextResponse.json({ error: "Valid category is required" }, { status: 400 });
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
    try {
        const item = await createMenuItem(body as MenuItemInput);
        await recordAudit(auth.session, {
            action: "menu_item.created",
            targetType: "menu_item",
            targetId: item.id,
            summary: `Created "${item.name}" at KES ${item.pricePerPerson}/person`,
            changes: {
                pricePerPerson: { after: item.pricePerPerson },
                category: { after: item.category },
            },
        });
        return NextResponse.json(item, { status: 201 });
    } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to create";
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}
