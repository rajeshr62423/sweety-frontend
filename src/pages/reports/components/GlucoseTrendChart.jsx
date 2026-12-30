import React, { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "../../../theme/ThemeContext";
import { formatDate } from "../../../utils/dateUtils";
import { GLUCOSE_TARGET_MAX, GLUCOSE_TARGET_MIN } from "../reportAnalytics";
import ChartTooltip from "./ChartTooltip";

const shouldAnimate = () =>
  typeof window === "undefined" ||
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const GlucoseTrendChart = ({
  data = [],
  loading,
  error,
  selectedDate,
  onSelectDate,
  timeframeLabel,
}) => {
  const { theme } = useTheme();
  const [visibleSeries, setVisibleSeries] = useState({
    average: true,
    highest: true,
    lowest: true,
  });

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.average && !next.highest && !next.lowest) {
        return prev;
      }
      return next;
    });
  };

  const seriesConfig = useMemo(
    () => [
      { key: "average", label: "Average", color: theme.chartBar },
      { key: "highest", label: "Highest", color: theme.error },
      { key: "lowest", label: "Lowest", color: theme.success },
    ],
    [theme]
  );

  const yDomain = useMemo(() => {
    if (data.length === 0) return [50, 200];
    let minVal = GLUCOSE_TARGET_MIN;
    let maxVal = GLUCOSE_TARGET_MAX;
    data.forEach((pt) => {
      if (pt.lowest < minVal) minVal = pt.lowest;
      if (pt.highest > maxVal) maxVal = pt.highest;
    });
    return [Math.max(40, Math.floor((minVal - 15) / 10) * 10), Math.min(600, Math.ceil((maxVal + 15) / 10) * 10)];
  }, [data]);

  const handleChartClick = (state) => {
    const clickedDate = state?.activePayload?.[0]?.payload?.date;
    if (clickedDate && onSelectDate) {
      onSelectDate(clickedDate);
    }
  };

  return (
    <section className="panel chart-card chart-card-wide" aria-label="Glucose Trend Over Time">
      <div className="chart-card-head">
        <div>
          <h3 className="chart-title">Glucose Trend Over Time</h3>
          <p className="chart-subtitle">
            {timeframeLabel} · Click any date point to inspect daily details below
          </p>
        </div>

        <div className="chart-legend-controls" role="group" aria-label="Toggle trend series">
          {seriesConfig.map((s) => {
            const active = visibleSeries[s.key];
            return (
              <button
                key={s.key}
                type="button"
                className={`chart-legend-pill ${active ? "is-active" : ""}`}
                onClick={() => toggleSeries(s.key)}
                aria-pressed={active}
              >
                <span
                  className="chart-legend-swatch"
                  style={{ backgroundColor: active ? s.color : theme.textDisabled }}
                  aria-hidden="true"
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="chart-skeleton skeleton" aria-hidden="true" />
      ) : error?.message ? (
        <div className="chart-state-box is-error" role="alert">
          {error.message}
        </div>
      ) : data.length === 0 ? (
        <div className="chart-state-box">
          <Activity size={24} strokeWidth={1.7} aria-hidden="true" />
          <strong>No readings in this window</strong>
          <span>Try switching the date range above or log a new reading.</span>
        </div>
      ) : (
        <div className="chart-body" style={{ height: 290 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 12, right: 16, left: -8, bottom: 4 }}
              onClick={handleChartClick}
              style={{ cursor: "pointer" }}
            >
              <CartesianGrid
                strokeDasharray="3 4"
                stroke={theme.divider}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: theme.textSecondary, fontSize: 12, fontWeight: 500 }}
                tickLine={false}
                axisLine={{ stroke: theme.border }}
                minTickGap={22}
              />
              <YAxis
                domain={yDomain}
                tick={{ fill: theme.textSecondary, fontSize: 12, fontWeight: 500 }}
                tickLine={false}
                axisLine={false}
                unit=" "
              />
              <ReferenceLine
                y={GLUCOSE_TARGET_MAX}
                stroke={theme.warning}
                strokeDasharray="5 5"
                strokeWidth={1.25}
                label={{
                  value: "Target 140",
                  position: "insideTopRight",
                  fill: theme.warningText,
                  fontSize: 11,
                  fontWeight: 600,
                }}
              />
              <Tooltip
                cursor={{ stroke: theme.border, strokeDasharray: "4 4" }}
                content={
                  <ChartTooltip
                    labelFormatter={(_, item) =>
                      item?.date ? `${formatDate(item.date)} (${item.count} reading${item.count === 1 ? "" : "s"})` : ""
                    }
                    rows={(item) =>
                      [
                        visibleSeries.highest && {
                          key: "highest",
                          label: "Highest",
                          value: `${item?.highest ?? "—"} mg/dl`,
                          color: theme.error,
                        },
                        visibleSeries.average && {
                          key: "average",
                          label: "Average",
                          value: `${item?.average !== undefined ? Number(item.average).toFixed(1) : "—"} mg/dl`,
                          color: theme.chartBar,
                        },
                        visibleSeries.lowest && {
                          key: "lowest",
                          label: "Lowest",
                          value: `${item?.lowest ?? "—"} mg/dl`,
                          color: theme.success,
                        },
                      ].filter(Boolean)
                    }
                  />
                }
              />
              {visibleSeries.average && (
                <Area
                  type="monotone"
                  dataKey="average"
                  name="Average"
                  stroke={theme.chartBar}
                  strokeWidth={2.5}
                  fill={theme.chartBar}
                  fillOpacity={0.08}
                  dot={(dotProps) => {
                    const isSelected = dotProps.payload?.date === selectedDate;
                    return (
                      <circle
                        key={`avg-dot-${dotProps.payload?.date}`}
                        cx={dotProps.cx}
                        cy={dotProps.cy}
                        r={isSelected ? 6 : data.length > 24 ? 0 : 3.5}
                        fill={isSelected ? theme.primary : theme.chartBar}
                        stroke={isSelected ? theme.primaryForeground : theme.surface}
                        strokeWidth={isSelected ? 2 : 1.5}
                      />
                    );
                  }}
                  activeDot={{
                    r: 6,
                    fill: theme.primary,
                    stroke: theme.primaryForeground,
                    strokeWidth: 2,
                  }}
                  isAnimationActive={shouldAnimate()}
                  animationDuration={500}
                />
              )}
              {visibleSeries.highest && (
                <Line
                  type="monotone"
                  dataKey="highest"
                  name="Highest"
                  stroke={theme.error}
                  strokeWidth={1.75}
                  strokeDasharray="4 3"
                  dot={false}
                  activeDot={{ r: 4.5, fill: theme.error, stroke: theme.surface, strokeWidth: 1.5 }}
                  isAnimationActive={shouldAnimate()}
                  animationDuration={500}
                />
              )}
              {visibleSeries.lowest && (
                <Line
                  type="monotone"
                  dataKey="lowest"
                  name="Lowest"
                  stroke={theme.success}
                  strokeWidth={1.75}
                  strokeDasharray="4 3"
                  dot={false}
                  activeDot={{ r: 4.5, fill: theme.success, stroke: theme.surface, strokeWidth: 1.5 }}
                  isAnimationActive={shouldAnimate()}
                  animationDuration={500}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};

export default GlucoseTrendChart;
