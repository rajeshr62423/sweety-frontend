import React from "react";

const ChartTooltip = ({ active, payload, label, labelFormatter, rows }) => {
  if (!active || !payload || payload.length === 0) return null;

  const firstItem = payload[0]?.payload;
  const resolvedLabel = labelFormatter
    ? labelFormatter(label, firstItem)
    : label;

  const entries = rows
    ? rows(firstItem, payload)
    : payload.map((entry) => ({
        key: entry.dataKey || entry.name,
        label: entry.name,
        value:
          entry.value !== null && entry.value !== undefined
            ? `${entry.value} mg/dl`
            : "—",
        color: entry.color || entry.fill,
      }));

  return (
    <div className="analytics-tooltip" role="status">
      {resolvedLabel && (
        <div className="analytics-tooltip-title">{resolvedLabel}</div>
      )}
      <div className="analytics-tooltip-rows">
        {entries.map((entry) => (
          <div key={entry.key} className="analytics-tooltip-row">
            <span className="analytics-tooltip-key">
              {entry.color && (
                <span
                  className="analytics-tooltip-dot"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden="true"
                />
              )}
              <span>{entry.label}</span>
            </span>
            <strong className="analytics-tooltip-val">{entry.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartTooltip;
