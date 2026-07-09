import { describe, expect, it } from "vitest";

import {
    applyTheme,
    clearThemeVariables,
    clearPersistedThemeNameCookie,
    persistThemeNameInCookie,
    readPersistedThemeNameFromCookie,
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

        expect(root.classList.contains("theme-old")).toBe(false);
        expect(root.classList.contains("theme-dark")).toBe(true);
        expect(root.getAttribute("data-theme")).toBe("dark");
        expect(root.style.getPropertyValue("--bg-color")).toBe("#101820");
    });
});

describe("clearThemeVariables", () => {
    it("removes css custom properties from the root", () => {
        const root = document.createElement("div");
        root.style.setProperty("--accent", "tomato");

        clearThemeVariables(["--accent"], root);

        expect(root.style.getPropertyValue("--accent")).toBe("");
    });
});

describe("toggleThemeName", () => {
    it("switches between dark and light names", () => {
        expect(toggleThemeName("dark", "light", "dark")).toBe("light");
        expect(toggleThemeName("light", "light", "dark")).toBe("dark");
    });
});

describe("cookie persistence", () => {
    it("persists, reads, and clears theme name in cookies", () => {
        clearPersistedThemeNameCookie("site-theme");

        persistThemeNameInCookie("dark", "site-theme", 1);
        expect(readPersistedThemeNameFromCookie("site-theme")).toBe("dark");

        clearPersistedThemeNameCookie("site-theme");
        expect(readPersistedThemeNameFromCookie("site-theme")).toBeNull();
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

        expect(document.head.querySelector("title")?.textContent).toBe("Example App | Dark");
        expect(validateThemeFromHeadTitle("dark")).toBe(true);
        expect(validateThemeFromHeadTitle("light")).toBe(false);
    });
});