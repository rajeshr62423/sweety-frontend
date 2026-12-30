import React from "react";
import { STORAGE_KEYS } from "../../../../utils/constants";

const MAX_RECENT_ITEMS = 5;

const DESCRIPTION_MAP = {
  "readings:all-readings": "View, filter, export, and manage all glucose logs",
  "readings:recent-7": "Readings recorded over the past 7 days",
  "readings:recent-30": "Readings recorded over the past 30 days",
  "reports:reports-summary": "Daily, Month-to-date, and Previous month stats",
  "reports:reports-daily": "Jump straight to slot-by-slot daily breakdown",
  "settings:profile": "View your account name, email, and role",
  "settings:appearance": "Switch between Light, Dark, and System theme",
};

const CATEGORY_MAP = {
  readings: "Pages",
  reports: "Reports",
  settings: "Settings",
};

export const CATEGORY_ORDER = [
  "Recent",
  "Pages",
  "Reports",
  "Readings",
  "Settings",
];

/**
 * Builds searchable global catalog strictly from real navigation routes & actions.
 */
export function buildSearchCatalog(groups = []) {
  const entries = [];

  groups.forEach((group) => {
    (group.items || []).forEach((item) => {
      if (Array.isArray(item.children) && item.children.length > 0) {
        item.children.forEach((child) => {
          const id = `${item.id}:${child.id}`;
          entries.push({
            id,
            title: child.title,
            description:
              DESCRIPTION_MAP[id] || `${item.title} · ${group.label}`,
            category: CATEGORY_MAP[item.id] || group.label || "Pages",
            icon: child.icon || item.icon,
            path: child.path,
            action: child.action,
            parentId: item.id,
            parentTitle: item.title,
            groupLabel: group.label,
          });
        });
      } else {
        entries.push({
          id: item.id,
          title: item.title,
          description: DESCRIPTION_MAP[item.id] || group.label,
          category: CATEGORY_MAP[item.id] || group.label || "Pages",
          icon: item.icon,
          path: item.path,
          action: item.action,
          parentId: null,
          parentTitle: null,
          groupLabel: group.label,
        });
      }
    });
  });

  return entries;
}

/**
 * Case-insensitive partial matching across title, description, parent, and category.
 */
export function filterCatalog(catalog = [], rawQuery = "") {
  const query = String(rawQuery || "").trim().toLowerCase();
  if (!query) return catalog;

  return catalog.filter((entry) => {
    const haystack = [
      entry.title,
      entry.description,
      entry.parentTitle,
      entry.category,
      entry.groupLabel,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });
}

/**
 * Groups items into ordered sections for display in QuickSearchResults.
 */
export function groupSearchResults(items = [], forceCategory = null) {
  if (forceCategory) {
    return items.length > 0
      ? [{ category: forceCategory, items }]
      : [];
  }

  const bucketMap = new Map();
  items.forEach((item) => {
    const cat = item.category || "Pages";
    if (!bucketMap.has(cat)) bucketMap.set(cat, []);
    bucketMap.get(cat).push(item);
  });

  const groups = [];
  CATEGORY_ORDER.forEach((category) => {
    if (bucketMap.has(category)) {
      groups.push({ category, items: bucketMap.get(category) });
      bucketMap.delete(category);
    }
  });

  // Append any remaining categories deterministically
  bucketMap.forEach((catItems, category) => {
    groups.push({ category, items: catItems });
  });

  return groups;
}

/**
 * Highlights all case-insensitive substring matches safely via React.createElement.
 */
export function highlightText(text, rawQuery) {
  const query = String(rawQuery || "").trim();
  if (!query || !text) return text;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = String(text).split(regex);

  return parts.map((part, idx) =>
    part.toLowerCase() === query.toLowerCase()
      ? React.createElement(
          "mark",
          { key: `${part}-${idx}`, className: "qs-mark" },
          part
        )
      : part
  );
}

export function readRecentSearchIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_ITEMS) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearchId(id) {
  if (!id || String(id).startsWith("reading:")) return readRecentSearchIds();
  try {
    const current = readRecentSearchIds().filter((item) => item !== id);
    const next = [id, ...current].slice(0, MAX_RECENT_ITEMS);
    localStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function isMacPlatform() {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/i.test(
    navigator.platform || navigator.userAgent || ""
  );
}
