import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><head></head><body></body></html>", {
    url: "http://localhost/"
});

const { window } = dom;

(globalThis as unknown as Record<string, unknown>).document = window.document;
(globalThis as unknown as Record<string, unknown>).window = window;

try {
    // Node >=21 defines `navigator` as a read-only global; skip if so.
    (globalThis as unknown as Record<string, unknown>).navigator = window.navigator;
} catch {
    // already a read-only global in newer Node — that's fine
}

try {
    (globalThis as unknown as Record<string, unknown>).localStorage = window.localStorage;
} catch {
    // read-only in some environments — not required by the source
}