import { formatSlotLabel, SLOTS } from "../../utils/constants";
import { dateISO, normalizeDateString, todayISO } from "../../utils/dateUtils";

export const TIMEFRAME_OPTIONS = [
  { id: "7", label: "7D" },
  { id: "30", label: "30D" },
  { id: "90", label: "90D" },
  { id: "mtd", label: "MTD" },
  { id: "all", label: "All" },
];

export const GLUCOSE_TARGET_MIN = 70;
export const GLUCOSE_TARGET_MAX = 140;

export function getAnalyticsDateBounds(timeframe, selectedDate) {
  const safeEnd = normalizeDateString(selectedDate) || todayISO();
  if (timeframe === "all") {
    return { startDate: "", endDate: "" };
  }

  const [year, month, day] = safeEnd.split("-").map(Number);
  const endObj = new Date(year, month - 1, day);

  if (timeframe === "mtd") {
    return {
      startDate: dateISO(new Date(year, month - 1, 1)),
      endDate: safeEnd,
    };
  }

  const days = Number(timeframe) || 30;
  const startObj = new Date(endObj);
  startObj.setDate(startObj.getDate() - days + 1);
  return {
    startDate: dateISO(startObj),
    endDate: safeEnd,
  };
}

export function formatShortDate(dateStr) {
  const normalized = normalizeDateString(dateStr);
  if (!normalized) return "";
  const [year, month, day] = normalized.split("-").map(Number);
  if (!year || !month || !day) return normalized;
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

/**
 * Aggregates readings by date for the interactive trend area/line chart.
 */
export function buildDailyTrendSeries(readings = []) {
  const byDate = new Map();

  readings.forEach((item) => {
    const key = normalizeDateString(item.date);
    const val = Number(item.value);
    if (!key || !Number.isFinite(val)) return;

    if (!byDate.has(key)) {
      byDate.set(key, { values: [] });
    }
    byDate.get(key).values.push(val);
  });

  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, bucket]) => {
      const vals = bucket.values;
      const sum = vals.reduce((acc, n) => acc + n, 0);
      const highest = Math.max(...vals);
      const lowest = Math.min(...vals);
      const average = Number((sum / vals.length).toFixed(1));
      return {
        date,
        label: formatShortDate(date),
        average,
        highest,
        lowest,
        count: vals.length,
      };
    });
}

/**
 * Aggregates readings by meal slot in chronological daily order.
 */
export function buildSlotAveragesSeries(readings = []) {
  const bucketMap = new Map(SLOTS.map((slot) => [slot, []]));

  readings.forEach((item) => {
    const val = Number(item.value);
    if (bucketMap.has(item.slot) && Number.isFinite(val)) {
      bucketMap.get(item.slot).push(val);
    }
  });

  return SLOTS.map((slot) => {
    const vals = bucketMap.get(slot) || [];
    if (vals.length === 0) {
      return {
        slot,
        label: formatSlotLabel(slot).replace(" (fasting)", ""),
        fullLabel: formatSlotLabel(slot),
        average: 0,
        highest: null,
        lowest: null,
        count: 0,
      };
    }

    const sum = vals.reduce((acc, n) => acc + n, 0);
    return {
      slot,
      label: formatSlotLabel(slot).replace(" (fasting)", ""),
      fullLabel: formatSlotLabel(slot),
      average: Number((sum / vals.length).toFixed(1)),
      highest: Math.max(...vals),
      lowest: Math.min(...vals),
      count: vals.length,
    };
  });
}

/**
 * Classifies real readings into clinically meaningful glucose range buckets.
 */
export function buildRangeDistribution(readings = [], theme) {
  let low = 0;
  let normal = 0;
  let elevated = 0;
  let high = 0;

  readings.forEach((item) => {
    const val = Number(item.value);
    if (!Number.isFinite(val)) return;
    if (val < GLUCOSE_TARGET_MIN) low += 1;
    else if (val <= GLUCOSE_TARGET_MAX) normal += 1;
    else if (val <= 180) elevated += 1;
    else high += 1;
  });

  const total = low + normal + elevated + high;
  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  return {
    total,
    timeInRangePct: total > 0 ? Number(((normal / total) * 100).toFixed(1)) : null,
    segments: [
      { key: "low", name: "Low (<70)", value: low, pct: pct(low), color: theme.info },
      {
        key: "normal",
        name: "In Range (70–140)",
        value: normal,
        pct: pct(normal),
        color: theme.success,
      },
      {
        key: "elevated",
        name: "Elevated (141–180)",
        value: elevated,
        pct: pct(elevated),
        color: theme.warning,
      },
      {
        key: "high",
        name: "High (>180)",
        value: high,
        pct: pct(high),
        color: theme.error,
      },
    ],
  };
}

/**
 * Builds grouped bar comparison data from the 3 official backend report endpoints.
 */
export function buildPeriodComparisonSeries(daily, mtd, monthly) {
  const numOrZero = (v) =>
    v !== null && v !== undefined && Number.isFinite(Number(v))
      ? Number(v)
      : 0;

  return [
    {
      period: "Daily",
      lowest: numOrZero(daily?.lowest),
      average: numOrZero(daily?.average),
      highest: numOrZero(daily?.highest),
      count: Number(daily?.count || 0),
    },
    {
      period: "Month-to-date",
      lowest: numOrZero(mtd?.lowest),
      average: numOrZero(mtd?.average),
      highest: numOrZero(mtd?.highest),
      count: Number(mtd?.count || 0),
    },
    {
      period: "Prev. month",
      lowest: numOrZero(monthly?.lowest),
      average: numOrZero(monthly?.average),
      highest: numOrZero(monthly?.highest),
      count: Number(monthly?.count || 0),
    },
  ];
}

/**
 * Computes numeric delta and percentage difference vs a baseline period average.
 */
export function computeAverageDelta(currentAvg, baselineAvg) {
  const curr = Number(currentAvg);
  const base = Number(baselineAvg);
  if (
    currentAvg === null ||
    currentAvg === undefined ||
    baselineAvg === null ||
    baselineAvg === undefined ||
    !Number.isFinite(curr) ||
    !Number.isFinite(base) ||
    base === 0
  ) {
    return null;
  }

  const diff = Number((curr - base).toFixed(1));
  const pct = Number((((curr - base) / base) * 100).toFixed(1));
  return {
    diff,
    pct,
    direction: diff > 0 ? "up" : diff < 0 ? "down" : "flat",
  };
}
