import { NextRequest, NextResponse } from "next/server";
import { createUser, listUsers, Role } from "@/lib/users";
import { authorizeApi } from "@/lib/auth/guards";
import { recordAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
    const auth = await authorizeApi("users:read", req);
    if (!auth.ok) return auth.response;
    const users = await listUsers();
    return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
    const auth = await authorizeApi("users:write", req);
    if (!auth.ok) return auth.response;
    const body = await req.json().catch(() => ({}));
    const username = typeof body?.username === "string" ? body.username : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const role = body?.role as Role;
    try {
        const user = await createUser({ username, password, role });
        await recordAudit(auth.session, {
            action: "user.created",
            targetType: "user",
            targetId: user.id,
            summary: `Created ${user.role} account "${user.username}"`,
            changes: { role: { after: user.role }, username: { after: user.username } },
        });
        return NextResponse.json(user, { status: 201 });
    } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to create";
        return NextResponse.json({ error: msg }, { status: 400 });
    }
}
