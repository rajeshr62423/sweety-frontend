import { STORAGE_KEYS } from "../utils/constants";
import { THEME_PREFERENCES, themes, tokenToCssVarMap } from "./tokens";

const VALID_PREFERENCES = new Set(Object.values(THEME_PREFERENCES));

export function isValidThemePreference(value) {
  return typeof value === "string" && VALID_PREFERENCES.has(value);
}

export function getSystemTheme() {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function"
  ) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? THEME_PREFERENCES.DARK
      : THEME_PREFERENCES.LIGHT;
  }
  return THEME_PREFERENCES.LIGHT;
}

export function resolveThemeName(preference) {
  if (preference === THEME_PREFERENCES.DARK) return THEME_PREFERENCES.DARK;
  if (preference === THEME_PREFERENCES.LIGHT) return THEME_PREFERENCES.LIGHT;
  return getSystemTheme();
}

export function getStoredThemePreference() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME_PREFERENCE);
    if (isValidThemePreference(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return THEME_PREFERENCES.SYSTEM;
}

export function persistThemePreference(preference) {
  try {
    if (isValidThemePreference(preference)) {
      localStorage.setItem(STORAGE_KEYS.THEME_PREFERENCE, preference);
    }
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Writes the resolved semantic theme tokens to :root CSS custom properties
 * and sets data-theme + color-scheme for native controls (scrollbars, date inputs).
 */
export function applyThemeToDocument(resolvedThemeName) {
  if (typeof document === "undefined") return;

  const theme = themes[resolvedThemeName] || themes.light;
  const root = document.documentElement;

  root.dataset.theme = theme.name;
  root.style.colorScheme = theme.name;

  Object.entries(tokenToCssVarMap).forEach(([tokenKey, cssVar]) => {
    const value = theme[tokenKey];
    if (value !== undefined) {
      root.style.setProperty(cssVar, value);
    }
  });
}
