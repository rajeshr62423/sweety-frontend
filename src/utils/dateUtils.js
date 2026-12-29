import { SLOTS } from "./constants";

export function todayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

export function dateISO(dateObj) {
  const local = new Date(
    dateObj.getTime() - dateObj.getTimezoneOffset() * 60000
  );
  return local.toISOString().slice(0, 10);
}

export function normalizeDateString(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

export function formatDate(dateStr) {
  const normalized = normalizeDateString(dateStr);
  if (!normalized) return "";
  const [year, month, day] = normalized.split("-").map(Number);
  if (!year || !month || !day) return normalized;
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getRangeFromDays(days) {
  if (!days || days === "all") return { startDate: "", endDate: "" };
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - Number(days) + 1);
  return {
    startDate: dateISO(start),
    endDate: dateISO(end),
  };
}

export function getReportPeriodLabels(selectedDate) {
  const safeDate = normalizeDateString(selectedDate) || todayISO();
  const [year, month] = safeDate.split("-").map(Number);
  const firstOfMonth = dateISO(new Date(year, month - 1, 1));
  const prevStart = dateISO(new Date(year, month - 2, 1));
  const prevEnd = dateISO(new Date(year, month - 1, 0));

  return {
    daily: formatDate(safeDate),
    monthToDate: `${formatDate(firstOfMonth)} – ${formatDate(safeDate)}`,
    previousMonth: `${formatDate(prevStart)} – ${formatDate(prevEnd)}`,
  };
}

export function getSlotSortIndex(slot) {
  const idx = SLOTS.indexOf(slot);
  return idx === -1 ? SLOTS.length : idx;
}

export function sortReadingsByDateAndSlot(rows = []) {
  return [...rows].sort((a, b) => {
    const dateA = normalizeDateString(a.date);
    const dateB = normalizeDateString(b.date);
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    return getSlotSortIndex(a.slot) - getSlotSortIndex(b.slot);
  });
}
