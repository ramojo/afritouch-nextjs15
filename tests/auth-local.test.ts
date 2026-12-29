import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeSessionToken, verifySessionToken } from "@/lib/auth/local";

const base = {
    userId: "user-1",
    username: "super",
    role: "superadmin" as const,
    sid: "session-1",
    exp: Math.floor(Date.now() / 1000) + 3600,
};

describe("local session tokens", () => {
    it("round-trips a valid token", () => {
        const token = makeSessionToken(base);
        assert.deepEqual(verifySessionToken(token), base);
    });

    it("rejects tampered payloads and signatures", () => {
        const token = makeSessionToken(base);
        const [payload, sig] = token.split(".");
        assert.equal(verifySessionToken(`${payload}x.${sig}`), null);
        assert.equal(verifySessionToken(`${payload}.${sig.slice(0, -1)}0`), null);
        assert.equal(verifySessionToken("not-a-token"), null);
        assert.equal(verifySessionToken(undefined), null);
    });

    it("rejects expired tokens", () => {
        const token = makeSessionToken({
            ...base,
            exp: Math.floor(Date.now() / 1000) - 1,
        });
        assert.equal(verifySessionToken(token), null);
    });

    it("rejects invalid roles and missing revocation id", () => {
        const invalidRole = makeSessionToken({
            ...base,
            role: "hacker" as never,
        });
        assert.equal(verifySessionToken(invalidRole), null);
        assert.throws(() =>
            makeSessionToken({ ...base, sid: undefined as never }),
        );
    });
});
