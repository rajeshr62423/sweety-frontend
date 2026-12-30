import React, { useId } from "react";
import { useTheme } from "../../theme/ThemeContext";

/**
 * Crisp flat vector Sweety droplet mark clipped to a mathematically smooth teardrop:
 * sweeping ribbon curves forming an "S", right-hand electric lime curve,
 * rising glucose trend line, and 4 circular data nodes representing daily readings.
 * Uses theme-specific balanced contrast for both Light and Dark surfaces.
 */
const SweetyLogo = ({
  size = 32,
  showWordmark = false,
  showSubtitle = false,
  wordmarkClassName = "",
  className = "",
}) => {
  const { isDark } = useTheme();
  const clipId = useId();

  const topCapFill = isDark
    ? "var(--color-text-secondary)"
    : "var(--color-text-primary)";
  const midFill = isDark
    ? "var(--color-border)"
    : "var(--color-text-secondary)";
  const channelFill = isDark
    ? "var(--color-sidebar-surface)"
    : "var(--color-surface)";
  const limeFill = "var(--color-primary)";
  const lineStroke = "var(--color-text-primary)";

  return (
    <span className={`sweety-logo ${className}`.trim()}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="sweety-logo-mark"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M100 18 C100 18, 162 84, 162 128 A62 62 0 1 1 38 128 C38 84, 100 18, 100 18 Z" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="200" height="200" fill={channelFill} />

          <path
            d="M0 0 H200 V24
               C166 50, 150 68, 134 72
               C96 108, 50 100, 16 148
               L0 148 Z"
            fill={topCapFill}
          />

          <path
            d="M28 178
               C46 132, 86 132, 128 112
               C156 98, 174 74, 186 48
               L186 200 L28 200 Z"
            fill={midFill}
          />

          <path
            d="M164 56
               C164 114, 134 164, 76 196
               L186 196 L186 56 Z"
            fill={limeFill}
          />

          <path
            d="M64 134 L88 112 L112 122 L138 86"
            fill="none"
            stroke={lineStroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <circle
            cx="64"
            cy="134"
            r="9.5"
            fill={limeFill}
            stroke={lineStroke}
            strokeWidth="4.5"
          />
          <circle
            cx="88"
            cy="112"
            r="9.5"
            fill={limeFill}
            stroke={lineStroke}
            strokeWidth="4.5"
          />
          <circle
            cx="112"
            cy="122"
            r="9.5"
            fill={limeFill}
            stroke={lineStroke}
            strokeWidth="4.5"
          />
          <circle
            cx="138"
            cy="86"
            r="9.5"
            fill={limeFill}
            stroke={lineStroke}
            strokeWidth="4.5"
          />
        </g>
      </svg>

      {showWordmark && (
        <span className={`sweety-logo-text ${wordmarkClassName}`.trim()}>
          <span className="sweety-logo-name">Sweety</span>
          {showSubtitle && (
            <span className="sweety-logo-sub">Blood Glucose Tracker</span>
          )}
        </span>
      )}
    </span>
  );
};

export default SweetyLogo;
