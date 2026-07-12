export interface ThemeDefinition {
    className?: string;
    dataTheme?: string;
    title?: string;
    variables?: Record<string, string>;
    attributes?: Record<string, string>;
}

export interface ApplyThemeOptions {
    root?: HTMLElement;
    previousClassNames?: string[];
    persistKey?: string;
    dependencies?: ThemeDependencies;
}

export interface ThemeDependencies {
    document?: Document;
    localStorage?: Pick<Storage, "getItem" | "setItem"> | null;
}

export type ThemePersistenceMode = "none" | "localStorage" | "cookie" | "both";

export interface ThemeAccessibilityOptions {
    setColorScheme?: boolean;
    announceTo?: HTMLElement;
    announceTemplate?: (themeName: string) => string;
}

export interface SetThemeOptions {
    themeName: string;
    themes: Record<string, ThemeDefinition>;
    previousClassNames?: string[];
    root?: HTMLElement;
    persistKey?: string;
    persistence?: ThemePersistenceMode;
    cookieMaxAgeDays?: number;
    accessibility?: ThemeAccessibilityOptions;
    dependencies?: ThemeDependencies;
}

const DEFAULT_STORAGE_KEY = "site-theme";
const DEFAULT_COOKIE_MAX_AGE_DAYS = 365;

function getSafeDocument(dependencies?: ThemeDependencies): Document | null {
    if (dependencies?.document) {
        return dependencies.document;
    }

    if (typeof document === "undefined") {
        return null;
    }

    return document;
}

function getSafeLocalStorage(dependencies?: ThemeDependencies): Pick<Storage, "getItem" | "setItem"> | null {
    if (dependencies?.localStorage !== undefined) {
        return dependencies.localStorage;
    }

    if (typeof localStorage === "undefined") {
        return null;
    }

    return localStorage;
}

export function applyTheme(theme: ThemeDefinition, options: ApplyThemeOptions = {}): void {
    const activeDocument = getSafeDocument(options.dependencies);
    if (!activeDocument) {
        return;
    }

    const root = options.root ?? activeDocument.documentElement;

    if (options.previousClassNames?.length) {
        root.classList.remove(...options.previousClassNames);
    }

    if (theme.className) {
        root.classList.add(theme.className);
    }

    if (theme.dataTheme) {
        root.setAttribute("data-theme", theme.dataTheme);
    }

    if (theme.attributes) {
        for (const [key, value] of Object.entries(theme.attributes)) {
            root.setAttribute(key, value);
        }
    }

    if (theme.variables) {
        for (const [variable, value] of Object.entries(theme.variables)) {
            root.style.setProperty(variable, value);
        }
    }

    if (theme.title) {
        activeDocument.title = theme.title;
    }

    if (options.persistKey) {
        getSafeLocalStorage(options.dependencies)?.setItem(options.persistKey, JSON.stringify(theme));
    }
}

export function clearThemeVariables(
    keys: string[],
    root?: HTMLElement,
    dependencies?: ThemeDependencies
): void {
    const activeDocument = getSafeDocument(dependencies);
    if (!root && !activeDocument) {
        return;
    }

    const activeRoot = root ?? activeDocument?.documentElement;
    if (!activeRoot) {
        return;
    }

    for (const key of keys) {
        activeRoot.style.removeProperty(key);
    }
}

export function persistThemeName(themeName: string, key = DEFAULT_STORAGE_KEY, dependencies?: ThemeDependencies): void {
    getSafeLocalStorage(dependencies)?.setItem(key, themeName);
}

// export function readPersistedThemeName(key = DEFAULT_STORAGE_KEY, dependencies?: ThemeDependencies): string | null {
//     return getSafeLocalStorage(dependencies)?.getItem(key) ?? null;
// }

export function persistThemeNameInCookie(
    themeName: string,
    key = DEFAULT_STORAGE_KEY,
    maxAgeDays = DEFAULT_COOKIE_MAX_AGE_DAYS,
    dependencies?: ThemeDependencies
): void {
    const activeDocument = getSafeDocument(dependencies);
    if (!activeDocument) {
        return;
    }

    const maxAgeSeconds = Math.max(1, Math.floor(maxAgeDays * 24 * 60 * 60));
    activeDocument.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(themeName)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax`;
}

export function readPersistedThemeNameFromCookie(key = DEFAULT_STORAGE_KEY, dependencies?: ThemeDependencies): string | null {
    const activeDocument = getSafeDocument(dependencies);
    if (!activeDocument) {
        return null;
    }

    const target = `${encodeURIComponent(key)}=`;
    const entries = activeDocument.cookie ? activeDocument.cookie.split(";") : [];

    for (const entry of entries) {
        const cookie = entry.trim();
        if (cookie.startsWith(target)) {
            return decodeURIComponent(cookie.slice(target.length));
        }
    }

    return null;
}

export function clearPersistedThemeNameCookie(key = DEFAULT_STORAGE_KEY): void {
    const activeDocument = getSafeDocument();
    if (!activeDocument) {
        return;
    }

    activeDocument.cookie = `${encodeURIComponent(key)}=; Max-Age=0; Path=/; SameSite=Lax`;
}

export function toggleThemeName(
    current: string | null,
    lightThemeName = "light",
    darkThemeName = "dark"
): string {
    return current === darkThemeName ? lightThemeName : darkThemeName;
}

export function validateThemeFromHeadTitle(expectedThemeName: string): boolean {
    const activeDocument = getSafeDocument();
    if (!activeDocument) {
        return false;
    }

    const title = activeDocument.head.querySelector("title")?.textContent ?? "";
    return title.toLowerCase().includes(expectedThemeName.toLowerCase());
}

export function setTheme(options: SetThemeOptions): ThemeDefinition | null {
    const {
        themeName,
        themes,
        previousClassNames,
        persistKey = DEFAULT_STORAGE_KEY,
        persistence = "localStorage",
        cookieMaxAgeDays = DEFAULT_COOKIE_MAX_AGE_DAYS,
        accessibility,
        dependencies,
        root
    } = options;

    const selectedTheme = themes[themeName];
    if (!selectedTheme) {
        return null;
    }

    const activeDocument = getSafeDocument(dependencies);
    if (!activeDocument) {
        return selectedTheme;
    }

    const rootElement = root ?? activeDocument.documentElement;
    applyTheme(selectedTheme, {
        root: rootElement,
        previousClassNames,
        dependencies
    });

    if (persistence === "localStorage" || persistence === "both") {
        persistThemeName(themeName, persistKey, dependencies);
    }

    if (persistence === "cookie" || persistence === "both") {
        persistThemeNameInCookie(themeName, persistKey, cookieMaxAgeDays, dependencies);
    }

    if (accessibility?.setColorScheme !== false) {
        rootElement.style.setProperty("color-scheme", themeName.toLowerCase().includes("dark") ? "dark" : "light");
    }

    if (accessibility?.announceTo) {
        const message = accessibility.announceTemplate
            ? accessibility.announceTemplate(themeName)
            : `Theme changed to ${themeName}`;

        accessibility.announceTo.setAttribute("aria-live", "polite");
        accessibility.announceTo.textContent = message;
    }

    return selectedTheme;
}
