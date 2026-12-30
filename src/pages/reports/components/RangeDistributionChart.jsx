import React from "react";
import { PieChart as PieIcon } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useTheme } from "../../../theme/ThemeContext";
import ChartTooltip from "./ChartTooltip";

const shouldAnimate = () =>
  typeof window === "undefined" ||
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const RangeDistributionChart = ({ distribution, loading, error }) => {
  const { theme } = useTheme();
  const total = distribution?.total || 0;
  const segments = distribution?.segments || [];
  const activeSegments = segments.filter((s) => s.value > 0);

  return (
    <section className="panel chart-card" aria-label="Reading Range Distribution">
      <div className="chart-card-head">
        <div>
          <h3 className="chart-title">Range Distribution</h3>
          <p className="chart-subtitle">
            Share of readings across target zones (mg/dl)
          </p>
        </div>
      </div>

      {loading ? (
        <div className="chart-skeleton skeleton" aria-hidden="true" />
      ) : error?.message ? (
        <div className="chart-state-box is-error" role="alert">
          {error.message}
        </div>
      ) : total === 0 ? (
        <div className="chart-state-box">
          <PieIcon size={24} strokeWidth={1.7} aria-hidden="true" />
          <strong>No distribution data</strong>
          <span>Log readings to see your time-in-range breakdown.</span>
        </div>
      ) : (
        <div className="donut-layout">
          <div className="donut-canvas">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeSegments}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="62%"
                  outerRadius="86%"
                  paddingAngle={activeSegments.length > 1 ? 3 : 0}
                  stroke={theme.surface}
                  strokeWidth={2}
                  isAnimationActive={shouldAnimate()}
                  animationDuration={500}
                >
                  {activeSegments.map((seg) => (
                    <Cell key={seg.key} fill={seg.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={
                    <ChartTooltip
                      rows={(item) => [
                        {
                          key: item?.key,
                          label: item?.name,
                          value: `${item?.value} (${item?.pct}%)`,
                          color: item?.color,
                        },
                      ]}
                    />
                  }
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center" aria-hidden="true">
              <strong className="donut-total">{total}</strong>
              <span className="donut-label">
                reading{total === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <ul className="donut-legend" aria-label="Range breakdown legend">
            {segments.map((seg) => (
              <li key={seg.key} className="donut-legend-item">
                <span className="donut-legend-left">
                  <span
                    className="donut-legend-dot"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="donut-legend-name">{seg.name}</span>
                </span>
                <span className="donut-legend-right">
                  <strong>{seg.value}</strong>
                  <span className="muted">{seg.pct}%</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default RangeDistributionChart;
