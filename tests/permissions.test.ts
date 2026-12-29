import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    hasPermission,
    isRole,
    permissionsForRole,
} from "@/lib/auth/permissions";

describe("role permissions", () => {
    it("recognises only known roles", () => {
        assert.equal(isRole("viewer"), true);
        assert.equal(isRole("admin"), true);
        assert.equal(isRole("superadmin"), true);
        assert.equal(isRole("owner"), false);
        assert.equal(isRole(undefined), false);
    });

    it("viewer is strictly read-only for catalogue", () => {
        assert.equal(hasPermission("viewer", "admin:access"), true);
        assert.equal(hasPermission("viewer", "packages:read"), true);
        assert.equal(hasPermission("viewer", "menu:read"), true);
        assert.equal(hasPermission("viewer", "packages:write"), false);
        assert.equal(hasPermission("viewer", "menu:write"), false);
        assert.equal(hasPermission("viewer", "quotes:read"), false);
        assert.equal(hasPermission("viewer", "quotes:write"), false);
        assert.equal(hasPermission("viewer", "upload:write"), false);
        assert.equal(hasPermission("viewer", "users:read"), false);
        assert.equal(hasPermission("viewer", "audit:read"), false);
    });

    it("admin can change prices and manage quotes but not users or audit", () => {
        assert.equal(hasPermission("admin", "packages:write"), true);
        assert.equal(hasPermission("admin", "menu:write"), true);
        assert.equal(hasPermission("admin", "quotes:read"), true);
        assert.equal(hasPermission("admin", "quotes:write"), true);
        assert.equal(hasPermission("admin", "upload:write"), true);
        assert.equal(hasPermission("admin", "users:read"), false);
        assert.equal(hasPermission("admin", "users:write"), false);
        assert.equal(hasPermission("admin", "audit:read"), false);
    });

    it("superadmin has every permission", () => {
        for (const p of permissionsForRole("superadmin")) {
            assert.equal(hasPermission("superadmin", p), true);
        }
        assert.equal(hasPermission("superadmin", "users:write"), true);
        assert.equal(hasPermission("superadmin", "audit:read"), true);
    });
});
