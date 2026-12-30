import React from "react";
import { useTheme } from "../../theme/ThemeContext";
import { THEME_PREFERENCES } from "../../theme/tokens";
import SidebarIcon from "../layout/sidebar/SidebarIcon";

const OPTIONS = [
  { value: THEME_PREFERENCES.LIGHT, label: "Light", iconName: "sun" },
  { value: THEME_PREFERENCES.DARK, label: "Dark", iconName: "moon" },
  { value: THEME_PREFERENCES.SYSTEM, label: "System", iconName: "monitor" },
];

const ThemeToggle = ({ compact = false }) => {
  const { preference, setThemePreference } = useTheme();

  return (
    <div
      className={`theme-toggle ${compact ? "compact" : ""}`.trim()}
      role="radiogroup"
      aria-label="Theme preference"
    >
      {OPTIONS.map(({ value, label, iconName }) => {
        const isActive = preference === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isActive}
            title={`${label} theme`}
            aria-label={`${label} theme`}
            className={`theme-toggle-btn ${isActive ? "active" : ""}`.trim()}
            onClick={() => setThemePreference(value)}
          >
            <SidebarIcon name={iconName} size={14} strokeWidth={2} />
            {!compact && <span className="theme-toggle-label">{label}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default ThemeToggle;
