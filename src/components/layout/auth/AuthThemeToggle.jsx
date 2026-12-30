import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../../theme/ThemeContext";
import { THEME_PREFERENCES } from "../../../theme/tokens";

/**
 * Floating top-right minimal theme toggle for authentication screens.
 * Uses the centralized ThemeContext so changes apply instantly and persist.
 */
const AuthThemeToggle = ({ className = "" }) => {
  const { isDark, setThemePreference } = useTheme();

  const handleToggle = () => {
    setThemePreference(
      isDark ? THEME_PREFERENCES.LIGHT : THEME_PREFERENCES.DARK
    );
  };

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      className={`auth-theme-toggle ${className}`.trim()}
      onClick={handleToggle}
      aria-label={label}
      title={label}
    >
      {isDark ? (
        <Sun size={18} strokeWidth={2} aria-hidden="true" />
      ) : (
        <Moon size={18} strokeWidth={2} aria-hidden="true" />
      )}
    </button>
  );
};

export default AuthThemeToggle;
