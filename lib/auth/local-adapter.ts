import { cookies } from "next/headers";
import type { AuthAdapter } from "./types";
import { SESSION_COOKIE, verifySessionToken } from "./local";
import { resolveLocalSession } from "./local-sessions";

const localAdapter: AuthAdapter = {
    provider: "local",
    managesUsersExternally: false,
    async getSession() {
        const c = await cookies();
        return resolveLocalSession(c.get(SESSION_COOKIE)?.value, verifySessionToken);
    },
};

export default localAdapter;
