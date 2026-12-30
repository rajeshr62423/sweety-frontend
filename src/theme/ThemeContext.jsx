import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { THEME_PREFERENCES, themes } from "./tokens";
import {
  applyThemeToDocument,
  getStoredThemePreference,
  getSystemTheme,
  isValidThemePreference,
  persistThemePreference,
  resolveThemeName,
} from "./themeUtils";

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [preference, setPreferenceState] = useState(() =>
    getStoredThemePreference()
  );
  const [systemTheme, setSystemTheme] = useState(() => getSystemTheme());

  const resolvedThemeName =
    preference === THEME_PREFERENCES.SYSTEM
      ? systemTheme
      : resolveThemeName(preference);

  const theme = themes[resolvedThemeName] || themes.light;

  // Listen to OS/device color-scheme changes dynamically
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      setSystemTheme(
        event.matches ? THEME_PREFERENCES.DARK : THEME_PREFERENCES.LIGHT
      );
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  // Apply semantic CSS custom properties immediately whenever theme resolves
  useEffect(() => {
    applyThemeToDocument(resolvedThemeName);
  }, [resolvedThemeName]);

  const setThemePreference = useCallback((nextPreference) => {
    if (!isValidThemePreference(nextPreference)) return;
    setPreferenceState(nextPreference);
    persistThemePreference(nextPreference);
  }, []);

  const cycleTheme = useCallback(() => {
    setPreferenceState((current) => {
      const order = [
        THEME_PREFERENCES.LIGHT,
        THEME_PREFERENCES.DARK,
        THEME_PREFERENCES.SYSTEM,
      ];
      const next = order[(order.indexOf(current) + 1) % order.length];
      persistThemePreference(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      themeName: resolvedThemeName,
      isDark: resolvedThemeName === THEME_PREFERENCES.DARK,
      preference,
      setThemePreference,
      cycleTheme,
    }),
    [theme, resolvedThemeName, preference, setThemePreference, cycleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return ctx;
}
