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
}

const DEFAULT_STORAGE_KEY = "site-theme";

export function applyTheme(theme: ThemeDefinition, options: ApplyThemeOptions = {}): void {
    const root = options.root ?? document.documentElement;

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
        document.title = theme.title;
    }

    if (options.persistKey) {
        localStorage.setItem(options.persistKey, JSON.stringify(theme));
    }
}

export function clearThemeVariables(keys: string[], root: HTMLElement = document.documentElement): void {
    for (const key of keys) {
        root.style.removeProperty(key);
    }
}

export function persistThemeName(themeName: string, key = DEFAULT_STORAGE_KEY): void {
    localStorage.setItem(key, themeName);
}

export function readPersistedThemeName(key = DEFAULT_STORAGE_KEY): string | null {
    return localStorage.getItem(key);
}

export function toggleThemeName(
    current: string | null,
    lightThemeName = "light",
    darkThemeName = "dark"
): string {
    return current === darkThemeName ? lightThemeName : darkThemeName;
}

export function validateThemeFromHeadTitle(expectedThemeName: string): boolean {
    const title = document.head.querySelector("title")?.textContent ?? "";
    return title.toLowerCase().includes(expectedThemeName.toLowerCase());
}
