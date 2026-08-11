import { describe, it } from "node:test";
import assert from "node:assert/strict";

import "./jsdom-setup";

describe("jsdom localStorage availability", () => {
    it("localStorage is available and functional", () => {
        const ls = (globalThis as unknown as Record<string, Storage | undefined>).localStorage;
        assert.ok(ls, "localStorage should be defined");
        ls?.setItem("test-key", "test-value");
        assert.equal(ls?.getItem("test-key"), "test-value");
    });
});