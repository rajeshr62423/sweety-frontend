import React from "react";
import { dateISO, todayISO } from "../../utils/dateUtils";
import DatePicker from "./DatePicker";

function getPresetRange(presetKey) {
  const now = new Date();
  const today = todayISO();

  switch (presetKey) {
    case "today":
      return { startDate: today, endDate: today };
    case "yesterday": {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      const iso = dateISO(y);
      return { startDate: iso, endDate: iso };
    }
    case "7": {
      const start = new Date(now);
      start.setDate(start.getDate() - 6);
      return { startDate: dateISO(start), endDate: today };
    }
    case "30": {
      const start = new Date(now);
      start.setDate(start.getDate() - 29);
      return { startDate: dateISO(start), endDate: today };
    }
    case "month": {
      const [year, month] = today.split("-").map(Number);
      const first = dateISO(new Date(year, month - 1, 1));
      return { startDate: first, endDate: today };
    }
    default:
      return { startDate: "", endDate: "" };
  }
}

const PRESETS = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7", label: "Last 7 Days" },
  { key: "30", label: "Last 30 Days" },
  { key: "month", label: "This Month" },
];

const DateRangePicker = ({
  startDate = "",
  endDate = "",
  onChange,
  maxDate = todayISO(),
}) => {
  const handleStartChange = (nextStart) => {
    const safeEnd = endDate && nextStart && nextStart > endDate ? nextStart : endDate;
    onChange({ startDate: nextStart, endDate: safeEnd });
  };

  const handleEndChange = (nextEnd) => {
    const safeStart =
      startDate && nextEnd && nextEnd < startDate ? nextEnd : startDate;
    onChange({ startDate: safeStart, endDate: nextEnd });
  };

  return (
    <div className="drp-wrap">
      <div className="drp-presets">
        {PRESETS.map((preset) => {
          const range = getPresetRange(preset.key);
          const isActive =
            startDate === range.startDate && endDate === range.endDate;
          return (
            <button
              key={preset.key}
              type="button"
              className={`drp-preset-btn ${isActive ? "active" : ""}`.trim()}
              onClick={() => onChange(range)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="drp-inputs">
        <div className="drp-field">
          <span className="drp-label">Start date</span>
          <DatePicker
            value={startDate}
            onChange={handleStartChange}
            max={endDate || maxDate}
            placeholder="Start date"
          />
        </div>
        <div className="drp-field">
          <span className="drp-label">End date</span>
          <DatePicker
            value={endDate}
            onChange={handleEndChange}
            min={startDate || undefined}
            max={maxDate}
            placeholder="End date"
          />
        </div>
      </div>
    </div>
  );
};

export default DateRangePicker;
