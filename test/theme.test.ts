import { describe, it } from "node:test";
import assert from "node:assert/strict";

import "./jsdom-setup";

import {
    applyTheme,
    clearThemeVariables,
    clearPersistedThemeNameCookie,
    persistThemeName,
    persistThemeNameInCookie,
    readPersistedThemeName,
    readPersistedThemeNameFromCookie,
    setTheme,
    toggleThemeName,
    validateThemeFromHeadTitle
} from "../src/index";

describe("applyTheme", () => {
    it("applies classes, data attribute, and css variables", () => {
        const root = document.createElement("div");
        root.classList.add("theme-old");

        applyTheme(
            {
                className: "theme-dark",
                dataTheme: "dark",
                variables: {
                    "--bg-color": "#101820"
                }
            },
            {
                root,
                previousClassNames: ["theme-old"]
            }
        );

        assert.equal(root.classList.contains("theme-old"), false);
        assert.equal(root.classList.contains("theme-dark"), true);
        assert.equal(root.getAttribute("data-theme"), "dark");
        assert.equal(root.style.getPropertyValue("--bg-color"), "#101820");
    });
});

describe("clearThemeVariables", () => {
    it("removes css custom properties from the root", () => {
        const root = document.createElement("div");
        root.style.setProperty("--accent", "tomato");

        clearThemeVariables(["--accent"], root);

        assert.equal(root.style.getPropertyValue("--accent"), "");
    });
});

describe("toggleThemeName", () => {
    it("switches between dark and light names", () => {
        assert.equal(toggleThemeName("dark", "light", "dark"), "light");
        assert.equal(toggleThemeName("light", "light", "dark"), "dark");
    });
});

describe("localStorage persistence", () => {
    it("persists and reads theme name via localStorage", () => {
        const ls = (globalThis as unknown as Record<string, Storage | undefined>).localStorage;
        ls?.removeItem("site-theme");

        persistThemeName("dark", "site-theme");
        assert.equal(readPersistedThemeName("site-theme"), "dark");

        ls?.removeItem("site-theme");
        assert.equal(readPersistedThemeName("site-theme"), null);
    });

    it("returns null when localStorage is unavailable", () => {
        assert.equal(
            readPersistedThemeName("site-theme", { localStorage: null }),
            null
        );
    });

    it("uses default key when none is provided", () => {
        const ls = (globalThis as unknown as Record<string, Storage | undefined>).localStorage;
        ls?.removeItem("site-theme");

        persistThemeName("light");
        assert.equal(readPersistedThemeName(), "light");

        ls?.removeItem("site-theme");
    });
});

describe("cookie persistence", () => {
    it("persists, reads, and clears theme name in cookies", () => {
        clearPersistedThemeNameCookie("site-theme");

        persistThemeNameInCookie("dark", "site-theme", 1);
        assert.equal(readPersistedThemeNameFromCookie("site-theme"), "dark");

        clearPersistedThemeNameCookie("site-theme");
        assert.equal(readPersistedThemeNameFromCookie("site-theme"), null);
    });
});

describe("validateThemeFromHeadTitle", () => {
    it("validates global theme change from title status in head", () => {
        document.head.innerHTML = "<title>Example App | Light</title>";

        applyTheme(
            {
                className: "theme-dark",
                dataTheme: "dark",
                title: "Example App | Dark"
            },
            {
                previousClassNames: ["theme-light", "theme-dark"]
            }
        );

        assert.equal(document.head.querySelector("title")?.textContent, "Example App | Dark");
        assert.equal(validateThemeFromHeadTitle("dark"), true);
        assert.equal(validateThemeFromHeadTitle("light"), false);
    });
});

describe("setTheme", () => {
    it("applies theme, persists it, and sets accessibility metadata in one call", () => {
        const root = document.createElement("div");
        root.classList.add("theme-light");

        const liveRegion = document.createElement("div");

        const selected = setTheme({
            themeName: "dark",
            themes: {
                light: {
                    className: "theme-light",
                    dataTheme: "light"
                },
                dark: {
                    className: "theme-dark",
                    dataTheme: "dark",
                    variables: {
                        "--bg-color": "#0b1020"
                    }
                }
            },
            root,
            previousClassNames: ["theme-light", "theme-dark"],
            persistKey: "site-theme",
            persistence: "both",
            accessibility: {
                setColorScheme: true,
                announceTo: liveRegion,
                announceTemplate: (name) => `Current theme: ${name}`
            }
        });

        assert.equal(selected?.className, "theme-dark");
        assert.equal(root.classList.contains("theme-light"), false);
        assert.equal(root.classList.contains("theme-dark"), true);
        assert.equal(root.getAttribute("data-theme"), "dark");
        assert.equal(root.style.getPropertyValue("--bg-color"), "#0b1020");
        assert.equal(root.style.getPropertyValue("color-scheme"), "dark");
        assert.equal(readPersistedThemeName("site-theme"), "dark");
        assert.equal(readPersistedThemeNameFromCookie("site-theme"), "dark");
        assert.equal(liveRegion.getAttribute("aria-live"), "polite");
        assert.equal(liveRegion.textContent, "Current theme: dark");
    });

    it("returns null for unknown theme names", () => {
        const result = setTheme({
            themeName: "high-contrast",
            themes: {
                light: { className: "theme-light" },
                dark: { className: "theme-dark" }
            }
        });

        assert.equal(result, null);
    });

    it("does not throw when dependencies are unavailable", () => {
        const result = setTheme({
            themeName: "dark",
            themes: {
                dark: { className: "theme-dark" }
            },
            dependencies: {
                document: undefined,
                localStorage: null
            }
        });

        assert.equal(result?.className, "theme-dark");
    });
});