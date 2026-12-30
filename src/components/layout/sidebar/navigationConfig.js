/**
 * Configurable navigation structure for AppSidebar.
 * Every path maps to a real, working route or action in Sweety Tracker.
 */
export const navigationConfig = [
  {
    id: "health",
    label: "Health",
    items: [
      {
        id: "readings",
        title: "Readings",
        icon: "activity",
        children: [
          {
            id: "all-readings",
            title: "All Readings",
            icon: "list",
            path: "/readings",
            matchSearch: "",
          },
          {
            id: "recent-7",
            title: "Last 7 Days",
            icon: "calendar-days",
            path: "/readings?range=7",
            matchSearch: "?range=7",
          },
          {
            id: "recent-30",
            title: "Last 30 Days",
            icon: "calendar",
            path: "/readings?range=30",
            matchSearch: "?range=30",
          },
        ],
      },
      {
        id: "reports",
        title: "Reports",
        icon: "bar-chart",
        children: [
          {
            id: "reports-summary",
            title: "Overview",
            icon: "pie-chart",
            path: "/reports",
            matchSearch: "",
          },
          {
            id: "reports-daily",
            title: "Daily Details",
            icon: "clock",
            path: "/reports?view=daily",
            matchSearch: "?view=daily",
          },
        ],
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [
      {
        id: "settings",
        title: "Settings",
        icon: "settings",
        children: [
          {
            id: "profile",
            title: "My Profile",
            icon: "user",
            action: "openProfile",
          },
          {
            id: "appearance",
            title: "Switch Theme",
            icon: "palette",
            action: "cycleTheme",
          },
        ],
      },
    ],
  },
];

export function isNavItemActive(item, location) {
  if (!item?.path) return false;
  const [itemPathname, itemSearch = ""] = item.path.split("?");
  const normalizedItemSearch = itemSearch ? `?${itemSearch}` : "";

  if (location.pathname !== itemPathname) {
    return false;
  }

  // Exact match for query-driven sub-items
  if (normalizedItemSearch) {
    return location.search === normalizedItemSearch;
  }

  // Default child matches when no specific range/view query is active
  if (item.matchSearch === "") {
    return !location.search;
  }

  return true;
}

export function isParentGroupActive(item, location) {
  if (!item?.children || item.children.length === 0) return false;
  return item.children.some((child) => {
    if (isNavItemActive(child, location)) return true;
    if (child.path) {
      const [childPath] = child.path.split("?");
      return location.pathname === childPath && child.matchSearch === "";
    }
    return false;
  });
}
