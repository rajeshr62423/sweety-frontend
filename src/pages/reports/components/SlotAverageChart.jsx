import React from "react";
import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "../../../theme/ThemeContext";
import ChartTooltip from "./ChartTooltip";

const SHORT_SLOT_LABELS = {
  Morning: "Morning",
  "After breakfast": "Breakfast",
  "After lunch": "Lunch",
  "After dinner": "Dinner",
};

const shouldAnimate = () =>
  typeof window === "undefined" ||
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const SlotAverageChart = ({
  data = [],
  loading,
  error,
  onSelectSlot,
}) => {
  const { theme } = useTheme();
  const hasAny = data.some((d) => d.count > 0);

  return (
    <section className="panel chart-card" aria-label="Average by Meal Slot">
      <div className="chart-card-head">
        <div>
          <h3 className="chart-title">Average by Meal Slot</h3>
          <p className="chart-subtitle">
            Click a bar to filter readings by slot
          </p>
        </div>
      </div>

      {loading ? (
        <div className="chart-skeleton skeleton" aria-hidden="true" />
      ) : error?.message ? (
        <div className="chart-state-box is-error" role="alert">
          {error.message}
        </div>
      ) : !hasAny ? (
        <div className="chart-state-box">
          <BarChart3 size={24} strokeWidth={1.7} aria-hidden="true" />
          <strong>No slot data yet</strong>
          <span>Readings across meal slots will appear here.</span>
        </div>
      ) : (
        <div className="chart-body" style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 12, left: -12, bottom: 4 }}
              barCategoryGap="24%"
            >
              <CartesianGrid
                strokeDasharray="3 4"
                stroke={theme.divider}
                vertical={false}
              />
              <XAxis
                dataKey="label"
                interval={0}
                tickFormatter={(val) => SHORT_SLOT_LABELS[val] || val}
                tick={{ fill: theme.textSecondary, fontSize: 12, fontWeight: 500 }}
                tickLine={false}
                axisLine={{ stroke: theme.border }}
              />
              <YAxis
                tick={{ fill: theme.textSecondary, fontSize: 12, fontWeight: 500 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: theme.secondaryBackground }}
                content={
                  <ChartTooltip
                    labelFormatter={(_, item) => item?.fullLabel || ""}
                    rows={(item) =>
                      item?.count > 0
                        ? [
                            {
                              key: "avg",
                              label: "Average",
                              value: `${Number(item.average).toFixed(1)} mg/dl`,
                              color: theme.chartBar,
                            },
                            {
                              key: "high",
                              label: "Highest",
                              value: `${item.highest} mg/dl`,
                              color: theme.error,
                            },
                            {
                              key: "low",
                              label: "Lowest",
                              value: `${item.lowest} mg/dl`,
                              color: theme.success,
                            },
                            {
                              key: "count",
                              label: "Readings",
                              value: `${item.count}`,
                            },
                          ]
                        : [
                            {
                              key: "empty",
                              label: "Status",
                              value: "No readings",
                            },
                          ]
                    }
                  />
                }
              />
              <Bar
                dataKey="average"
                radius={[8, 8, 2, 2]}
                maxBarSize={54}
                onClick={(barData) => {
                  if (barData?.slot && barData.count > 0 && onSelectSlot) {
                    onSelectSlot(barData.slot);
                  }
                }}
                isAnimationActive={shouldAnimate()}
                animationDuration={500}
              >
                {data.map((entry) => (
                  <Cell
                    key={entry.slot}
                    fill={entry.count > 0 ? theme.chartBar : theme.chartBarMuted}
                    style={{ cursor: entry.count > 0 ? "pointer" : "default" }}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};

export default SlotAverageChart;
