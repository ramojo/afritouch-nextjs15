import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildChanges, isSensitiveChange } from "@/lib/audit";

describe("audit diff builder", () => {
    it("records price changes with before/after values", () => {
        const changes = buildChanges(
            { price: "KES 2,500", name: "Gold" },
            { price: "KES 3,200", name: "Gold" },
        );
        assert.deepEqual(changes, {
            price: { before: "KES 2,500", after: "KES 3,200" },
        });
        assert.equal(isSensitiveChange(changes), true);
    });

    it("never records passwords, hashes, salts or tokens", () => {
        const changes = buildChanges(
            { password: "old", salt: "abc", passwordHash: "hash", token: "tok" },
            { password: "new", salt: "def", passwordHash: "hash2", token: "tok2" },
        );
        assert.equal(changes, null);
    });

    it("redacts nested secrets while keeping non-secret diffs", () => {
        const changes = buildChanges(
            { role: "admin", credentials: { password: "old" } },
            { role: "superadmin", credentials: { password: "new" } },
        );
        // Redacted values are identical before/after, so the secret-only diff
        // is omitted entirely.
        assert.deepEqual(changes, {
            role: { before: "admin", after: "superadmin" },
        });
        assert.equal(isSensitiveChange(changes), true);
    });

    it("returns null when nothing changed", () => {
        assert.equal(buildChanges({ a: 1 }, { a: 1 }), null);
        assert.equal(buildChanges(null, null), null);
    });

    it("records deletions as before-only diffs", () => {
        const changes = buildChanges({ name: "Bronze", price: "KES 1,000" }, null);
        assert.equal(changes?.name?.before, "Bronze");
        assert.equal(changes?.name?.after, undefined);
    });
});
