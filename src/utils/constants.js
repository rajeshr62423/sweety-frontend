export const SLOT_LABELS = {
  MORNING: "Morning (fasting)",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

export const SLOTS = [
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

export const SLOT_OPTIONS = SLOTS.map((slot) => ({
  value: slot,
  label: SLOT_LABELS[slot],
}));

export function formatSlotLabel(slot) {
  return SLOT_LABELS[slot] || slot;
}

export function formatDuplicateSlotMessage(slot) {
  const label = formatSlotLabel(slot);
  const article = /^[aeiou]/i.test(label) ? "an" : "a";
  return `You already have ${article} ${label} reading for this date.`;
}

export const DATE_FILTER_OPTIONS = [
  { value: "all", label: "All dates" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 3 months" },
];

export const DEFAULT_PAGE_SIZE = 10;

export const STORAGE_KEYS = {
  AUTH_TOKEN: "sweety_auth_token",
  REMEMBER_EMAIL: "sweety_remember_email",
  THEME_PREFERENCE: "sweety_theme_preference",
  SIDEBAR_COLLAPSED: "sweety_sidebar_collapsed",
  SIDEBAR_EXPANDED_GROUPS: "sweety_sidebar_expanded_groups",
  RECENT_SEARCHES: "sweety_recent_searches",
};

export const GLUCOSE_MIN = 40;
export const GLUCOSE_MAX = 600;
export const MAX_READINGS_PER_DAY = 4;
