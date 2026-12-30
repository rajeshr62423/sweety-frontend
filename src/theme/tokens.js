export const typography = Object.freeze({
  fontFamily:
    '"Quicksand", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  weights: Object.freeze({
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  }),
  sizes: Object.freeze({
    pageTitle: "clamp(24px, 2.2vw, 28px)",
    sectionTitle: "19px",
    cardTitle: "16px",
    body: "14px",
    nav: "14px",
    table: "13.5px",
    button: "14px",
    label: "13px",
    helper: "12px",
  }),
  lineHeights: Object.freeze({
    tight: 1.25,
    snug: 1.35,
    normal: 1.5,
  }),
});

export const THEME_PREFERENCES = Object.freeze({
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
});

export const lightTheme = Object.freeze({
  name: "light",
  primary: "#E7FE55",
  primaryHover: "#D9F040",
  primarySoft: "rgba(231, 254, 85, 0.28)",
  primaryRing: "rgba(182, 204, 24, 0.35)",
  primaryForeground: "#0E130F",

  background: "#F3F2E9",
  secondaryBackground: "#EAE9DF",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  sidebarSurface: "#FFFFFF",
  sidebarHover: "#EAE9DF",

  textPrimary: "#0E130F",
  textSecondary: "#666B63",
  textDisabled: "#949990",

  border: "#DEDED3",
  divider: "#DEDED3",

  success: "#16794B",
  successSoft: "#E9F7F0",
  successBorder: "#B4E2CA",
  successText: "#0F5E39",

  warning: "#A16207",
  warningSoft: "#FEF7E0",
  warningBorder: "#F0DA98",
  warningText: "#7C4A05",

  error: "#C4323B",
  errorSoft: "#FDF1F1",
  errorBorder: "#F3C6C8",
  errorText: "#9E222A",

  info: "#2D5F8A",
  infoSoft: "#EDF4FA",
  infoBorder: "#C5D9EA",
  infoText: "#1F496C",

  overlay: "rgba(14, 19, 15, 0.44)",
  shadow: "0 2px 10px rgba(14, 19, 15, 0.05)",
  shadowLg: "0 18px 48px rgba(14, 19, 15, 0.14)",
  deviceFrame: "#2B302C",
  chartBar: "#0E130F",
  chartBarMuted: "#C9CBC0",
  accentBadgeBg: "#E7FE55",
  accentBadgeText: "#0E130F",
});

export const darkTheme = Object.freeze({
  name: "dark",
  primary: "#E7FD56",
  primaryHover: "#D6EC42",
  primarySoft: "rgba(231, 253, 86, 0.16)",
  primaryRing: "rgba(231, 253, 86, 0.28)",
  primaryForeground: "#0E130F",

  background: "#0E130F",
  secondaryBackground: "#0F1511",
  surface: "#303330",
  surfaceElevated: "#383B37",
  sidebarSurface: "#0F1511",
  sidebarHover: "#303330",

  textPrimary: "#FFFFFF",
  textSecondary: "#A5AAA4",
  textDisabled: "#6F756E",

  border: "#414640",
  divider: "#414640",

  success: "#4ADE80",
  successSoft: "rgba(74, 222, 128, 0.14)",
  successBorder: "rgba(74, 222, 128, 0.34)",
  successText: "#86EFAC",

  warning: "#FBBF24",
  warningSoft: "rgba(251, 191, 36, 0.14)",
  warningBorder: "rgba(251, 191, 36, 0.35)",
  warningText: "#FDE68A",

  error: "#F87171",
  errorSoft: "rgba(248, 113, 113, 0.14)",
  errorBorder: "rgba(248, 113, 113, 0.36)",
  errorText: "#FCA5A5",

  info: "#7DD3FC",
  infoSoft: "rgba(125, 211, 252, 0.14)",
  infoBorder: "rgba(125, 211, 252, 0.34)",
  infoText: "#BAE6FD",

  overlay: "rgba(14, 19, 15, 0.72)",
  shadow: "0 2px 12px rgba(14, 19, 15, 0.38)",
  shadowLg: "0 20px 54px rgba(14, 19, 15, 0.58)",
  deviceFrame: "#1C211D",
  chartBar: "#E7FD56",
  chartBarMuted: "#414640",
  accentBadgeBg: "#E7FD56",
  accentBadgeText: "#0E130F",
});

export const themes = Object.freeze({
  light: lightTheme,
  dark: darkTheme,
});

/**
 * Single mapping from semantic theme tokens to CSS custom properties.
 */
export const tokenToCssVarMap = Object.freeze({
  primary: "--color-primary",
  primaryHover: "--color-primary-hover",
  primarySoft: "--color-primary-soft",
  primaryRing: "--color-primary-ring",
  primaryForeground: "--color-primary-foreground",

  background: "--color-background",
  secondaryBackground: "--color-secondary-background",
  surface: "--color-surface",
  surfaceElevated: "--color-surface-elevated",
  sidebarSurface: "--color-sidebar-surface",
  sidebarHover: "--color-sidebar-hover",

  textPrimary: "--color-text-primary",
  textSecondary: "--color-text-secondary",
  textDisabled: "--color-text-disabled",

  border: "--color-border",
  divider: "--color-divider",

  success: "--color-success",
  successSoft: "--color-success-soft",
  successBorder: "--color-success-border",
  successText: "--color-success-text",

  warning: "--color-warning",
  warningSoft: "--color-warning-soft",
  warningBorder: "--color-warning-border",
  warningText: "--color-warning-text",

  error: "--color-error",
  errorSoft: "--color-error-soft",
  errorBorder: "--color-error-border",
  errorText: "--color-error-text",

  info: "--color-info",
  infoSoft: "--color-info-soft",
  infoBorder: "--color-info-border",
  infoText: "--color-info-text",

  overlay: "--color-overlay",
  shadow: "--shadow-surface",
  shadowLg: "--shadow-elevated",
  deviceFrame: "--color-device-frame",
  chartBar: "--color-chart-bar",
  chartBarMuted: "--color-chart-bar-muted",
  accentBadgeBg: "--color-accent-badge-bg",
  accentBadgeText: "--color-accent-badge-text",
});
