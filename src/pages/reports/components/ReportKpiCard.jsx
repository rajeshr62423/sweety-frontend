import React from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

const ReportKpiCard = ({
  title,
  range,
  value,
  unit = "mg/dl",
  delta,
  deltaLabel,
  metaItems = [],
  loading,
  error,
  emptyText = "No readings yet",
  accent = false,
  icon: Icon,
}) => {
  const hasValue = value !== null && value !== undefined && value !== "";

  const renderDelta = () => {
    if (!delta) return null;
    const isUp = delta.direction === "up";
    const isDown = delta.direction === "down";
    const DeltaIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;
    const toneClass = isUp
      ? "kpi-delta-up"
      : isDown
      ? "kpi-delta-down"
      : "kpi-delta-flat";
    const sign = delta.diff > 0 ? "+" : "";

    return (
      <div className="kpi-delta-row">
        <span className={`kpi-delta ${toneClass}`}>
          <DeltaIcon size={13} strokeWidth={2.2} aria-hidden="true" />
          <span>
            {sign}
            {Number(delta.diff).toFixed(1)} mg/dl ({sign}
            {Number(delta.pct).toFixed(1)}%)
          </span>
        </span>
        {deltaLabel && <span className="kpi-delta-label">{deltaLabel}</span>}
      </div>
    );
  };

  return (
    <section
      className={`panel kpi-card ${accent ? "kpi-card-accent" : ""}`}
      aria-label={title}
    >
      <div className="kpi-card-head">
        <div>
          <h3 className="kpi-title">{title}</h3>
          {range && <div className="kpi-range">{range}</div>}
        </div>
        {Icon && (
          <span className="kpi-icon-badge" aria-hidden="true">
            <Icon size={16} strokeWidth={2} />
          </span>
        )}
      </div>

      {loading ? (
        <div className="kpi-skeleton-wrap" aria-hidden="true">
          <div className="skeleton kpi-skeleton-value" />
          <div className="skeleton kpi-skeleton-pill" />
          <div className="skeleton kpi-skeleton-meta" />
        </div>
      ) : error?.message ? (
        <div className="kpi-error" role="alert">
          {error.message}
        </div>
      ) : hasValue ? (
        <>
          <div className="kpi-value-row">
            <span className="kpi-value">{value}</span>
            {unit && <span className="kpi-unit">{unit}</span>}
          </div>
          {renderDelta()}
          {metaItems.length > 0 && (
            <div className="kpi-meta-grid">
              {metaItems.map((item) => (
                <div key={item.label} className="kpi-meta-item">
                  <span className="kpi-meta-label">{item.label}</span>
                  <strong className="kpi-meta-val">{item.value}</strong>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="kpi-empty">{emptyText}</div>
      )}
    </section>
  );
};

export default ReportKpiCard;
