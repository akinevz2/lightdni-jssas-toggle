# lightdni-jssas-toggle

[![CI](https://github.com/akinevz2/lightdni-jssas-toggle/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/akinevz2/lightdni-jssas-toggle/actions/workflows/ci.yml)

TypeScript utility package for applying and toggling CSS themes in website projects.

## Features

- Apply theme classes and attributes to the root element
- Set CSS variables dynamically
- Persist selected theme name to localStorage
- Toggle between light/dark theme names
- Works in vanilla JS/TS, React, and Vue projects

## Installation

```bash
npm install lightdni-jssas-toggle
```

## Core API

```ts
import {
  applyTheme,
  clearThemeVariables,
  persistThemeName,
  readPersistedThemeName,
  toggleThemeName,
  validateThemeFromHeadTitle
} from "lightdni-jssas-toggle";
```

## Vanilla Usage

```ts
import {
  applyTheme,
  persistThemeName,
  readPersistedThemeName,
  toggleThemeName
} from "lightdni-jssas-toggle";

const themes = {
  light: {
    className: "theme-light",
    dataTheme: "light",
    variables: {
      "--bg": "#ffffff",
      "--text": "#111111"
    }
  },
  dark: {
    className: "theme-dark",
    dataTheme: "dark",
    variables: {
      "--bg": "#101820",
      "--text": "#f2f2f2"
    }
  }
} as const;

const stored = readPersistedThemeName() ?? "light";
let currentTheme = stored === "dark" ? "dark" : "light";

applyTheme(themes[currentTheme], {
  previousClassNames: ["theme-light", "theme-dark"]
});

document.getElementById("theme-toggle")?.addEventListener("click", () => {
  currentTheme = toggleThemeName(currentTheme, "light", "dark") as "light" | "dark";
  applyTheme(themes[currentTheme], {
    previousClassNames: ["theme-light", "theme-dark"]
  });
  persistThemeName(currentTheme);
});
```

## React Usage

```tsx
import { useEffect, useMemo, useState } from "react";
import {
  applyTheme,
  persistThemeName,
  readPersistedThemeName,
  toggleThemeName
} from "lightdni-jssas-toggle";

type ThemeName = "light" | "dark";

const themeMap = {
  light: {
    className: "theme-light",
    dataTheme: "light",
    variables: { "--bg": "#ffffff", "--text": "#111111" }
  },
  dark: {
    className: "theme-dark",
    dataTheme: "dark",
    variables: { "--bg": "#111827", "--text": "#f9fafb" }
  }
} as const;

export function ThemeToggleButton() {
  const initialTheme = (readPersistedThemeName() as ThemeName | null) ?? "light";
  const [theme, setTheme] = useState<ThemeName>(initialTheme);

  const currentThemeDefinition = useMemo(() => themeMap[theme], [theme]);

  useEffect(() => {
    applyTheme(currentThemeDefinition, {
      previousClassNames: ["theme-light", "theme-dark"]
    });
    persistThemeName(theme);
  }, [currentThemeDefinition, theme]);

  return (
    <button
      type="button"
      onClick={() => setTheme((prev) => toggleThemeName(prev, "light", "dark") as ThemeName)}
    >
      Toggle Theme
    </button>
  );
}
```

## Vue Usage

```ts
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  applyTheme,
  persistThemeName,
  readPersistedThemeName,
  toggleThemeName
} from "lightdni-jssas-toggle";

type ThemeName = "light" | "dark";

const themeName = ref<ThemeName>((readPersistedThemeName() as ThemeName | null) ?? "light");

const themeDefinition = computed(() => {
  if (themeName.value === "dark") {
    return {
      className: "theme-dark",
      dataTheme: "dark",
      variables: {
        "--bg": "#0b1020",
        "--text": "#f8fafc"
      }
    };
  }

  return {
    className: "theme-light",
    dataTheme: "light",
    variables: {
      "--bg": "#ffffff",
      "--text": "#0f172a"
    }
  };
});

watch(
  themeDefinition,
  (theme) => {
    applyTheme(theme, { previousClassNames: ["theme-light", "theme-dark"] });
    persistThemeName(themeName.value);
  },
  { immediate: true }
);

function onToggleTheme(): void {
  themeName.value = toggleThemeName(themeName.value, "light", "dark") as ThemeName;
}
</script>

<template>
  <button type="button" @click="onToggleTheme">Toggle Theme</button>
</template>
```

## Development

```bash
npm install
npm run lint
npm run typecheck
npm run test
npm run build
```

## Publish Checklist

- Ensure all checks pass:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run test`
  - `npm run build`
- Verify npm package contents:
  - `npm run pack:check`
- Publish to npm:
  - `npm publish --access public`

## License

MIT