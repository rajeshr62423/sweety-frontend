import React from "react";
import { BarChart2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "../../../theme/ThemeContext";
import ChartTooltip from "./ChartTooltip";

const shouldAnimate = () =>
  typeof window === "undefined" ||
  !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const PeriodComparisonChart = ({
  data = [],
  loading,
  error,
}) => {
  const { theme } = useTheme();
  const hasAny = data.some((d) => d.count > 0);

  return (
    <section
      className="panel chart-card chart-card-wide"
      aria-label="Period Comparison"
    >
      <div className="chart-card-head">
        <div>
          <h3 className="chart-title">Period Comparison</h3>
          <p className="chart-subtitle">
            Lowest, average, and highest glucose across Daily, Month-to-date, and Previous month
          </p>
        </div>

        <div className="chart-static-legend" aria-hidden="true">
          <span className="chart-static-legend-item">
            <span
              className="chart-legend-swatch"
              style={{ backgroundColor: theme.success }}
            />
            Lowest
          </span>
          <span className="chart-static-legend-item">
            <span
              className="chart-legend-swatch"
              style={{ backgroundColor: theme.chartBar }}
            />
            Average
          </span>
          <span className="chart-static-legend-item">
            <span
              className="chart-legend-swatch"
              style={{ backgroundColor: theme.error }}
            />
            Highest
          </span>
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
          <BarChart2 size={24} strokeWidth={1.7} aria-hidden="true" />
          <strong>No comparison data yet</strong>
          <span>Period benchmarks appear once readings exist.</span>
        </div>
      ) : (
        <div className="chart-body" style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 16, left: -12, bottom: 4 }}
              barGap={6}
              barCategoryGap="28%"
            >
              <CartesianGrid
                strokeDasharray="3 4"
                stroke={theme.divider}
                vertical={false}
              />
              <XAxis
                dataKey="period"
                tick={{ fill: theme.textSecondary, fontSize: 12, fontWeight: 600 }}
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
                    labelFormatter={(lbl, item) =>
                      `${lbl} (${item?.count || 0} reading${item?.count === 1 ? "" : "s"})`
                    }
                    rows={(item) =>
                      item?.count > 0
                        ? [
                            {
                              key: "lowest",
                              label: "Lowest",
                              value: `${item.lowest} mg/dl`,
                              color: theme.success,
                            },
                            {
                              key: "average",
                              label: "Average",
                              value: `${Number(item.average).toFixed(1)} mg/dl`,
                              color: theme.chartBar,
                            },
                            {
                              key: "highest",
                              label: "Highest",
                              value: `${item.highest} mg/dl`,
                              color: theme.error,
                            },
                          ]
                        : [
                            {
                              key: "empty",
                              label: "Status",
                              value: "No readings in period",
                            },
                          ]
                    }
                  />
                }
              />
              <Bar
                dataKey="lowest"
                name="Lowest"
                fill={theme.success}
                radius={[6, 6, 2, 2]}
                maxBarSize={36}
                isAnimationActive={shouldAnimate()}
                animationDuration={500}
              />
              <Bar
                dataKey="average"
                name="Average"
                fill={theme.chartBar}
                radius={[6, 6, 2, 2]}
                maxBarSize={36}
                isAnimationActive={shouldAnimate()}
                animationDuration={500}
              />
              <Bar
                dataKey="highest"
                name="Highest"
                fill={theme.error}
                radius={[6, 6, 2, 2]}
                maxBarSize={36}
                isAnimationActive={shouldAnimate()}
                animationDuration={500}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
};

export default PeriodComparisonChart;
