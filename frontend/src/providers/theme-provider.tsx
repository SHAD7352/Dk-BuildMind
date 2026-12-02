"use client";

import * as React from "react";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = "bm_theme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyThemeAttribute(resolved: ResolvedTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", resolved);
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
}: {
  children: React.ReactNode;
  defaultTheme?: ThemeMode;
}) {
  const subscribe = React.useCallback((onStoreChange: () => void) => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener("storage", onStoreChange);
    window.addEventListener("bm-theme-change", onStoreChange);
    media.addEventListener("change", onStoreChange);
    return () => {
      window.removeEventListener("storage", onStoreChange);
      window.removeEventListener("bm-theme-change", onStoreChange);
      media.removeEventListener("change", onStoreChange);
    };
  }, []);

  const getSnapshot = React.useCallback((): ThemeMode => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }
    return defaultTheme;
  }, [defaultTheme]);

  const theme = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => defaultTheme,
  );

  const getResolvedSnapshot = React.useCallback((): ResolvedTheme => {
    const mode = getSnapshot();
    return mode === "system" ? getSystemTheme() : mode;
  }, [getSnapshot]);

  const resolvedTheme = React.useSyncExternalStore(
    subscribe,
    getResolvedSnapshot,
    () => (defaultTheme === "dark" ? "dark" : "light"),
  );

  React.useEffect(() => {
    applyThemeAttribute(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = (next: ThemeMode) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    window.dispatchEvent(new Event("bm-theme-change"));
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
