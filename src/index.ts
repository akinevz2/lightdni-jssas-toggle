export interface ThemeDefinition {
    className?: string;
    dataTheme?: string;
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

export function flashbang(

): void {
    const root = document.documentElement;
    const originalBackground = root.style.backgroundColor;
    const originalColor = root.style.color;
    const originalTransition = root.style.transition;
    const flashOn = (): void => {
        root.style.transition = "none";
        root.style.backgroundColor = "#fff";
        root.style.color = "#000";
    }
    const rotateRestorations = (): void => {
        // these should pass without delay
        root.style.transition = originalTransition;
        root.style.backgroundColor = originalBackground;
        root.style.color = originalColor;
    }
    const monad = {
        "onReturn": flashOn,
        "onExit": rotateRestorations,
        "next": "onReturn" as const
    }
    const applyMonad = (monad: { onReturn: () => void, onExit: () => void, next: "onReturn" | "onExit" }): void => {
        const nextAction = monad.next;
        const { apply, bind } = monad[nextAction];
        bind(apply);
        if (nextAction === "onReturn") {
            monad.next = "onExit";
        } else {
            monad.next = "onReturn";
        }
        const seconds = 12 * 3600 * 3600;
        setTimeout(() => applyMonad(monad), 12);
    }
    applyMonad(monad);
}
