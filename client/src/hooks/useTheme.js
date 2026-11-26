import { useEffect, useState } from "react";

const THEME_STORAGE_KEY = "chatgpt-clone-theme";

function resolveEffectiveTheme(mode) {
  if (mode === "light" || mode === "dark") {
    return mode;
  }
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return "light";
}

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return "system";
  });

  const [resolvedTheme, setResolvedTheme] = useState(() =>
    resolveEffectiveTheme(theme),
  );

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }

    const applyTheme = () => {
      const next = resolveEffectiveTheme(theme);
      setResolvedTheme(next);
      const root = document.documentElement;
      if (next === "dark") {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    };

    applyTheme();

    if (theme === "system" && window.matchMedia) {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const listener = () => applyTheme();
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, [theme]);

  const toggleLightDark = () => {
    setTheme((prev) => {
      const current = resolveEffectiveTheme(prev);
      return current === "dark" ? "light" : "dark";
    });
  };

  return { theme, resolvedTheme, setTheme, toggleLightDark };
}
