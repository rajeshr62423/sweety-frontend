import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  CalendarDays,
  CalendarRange,
  Coffee,
  Moon,
  Sunrise,
  Target,
  Utensils,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Button from "../../components/common/Button";
import DatePicker from "../../components/common/DatePicker";
import ExportDropdown from "../../components/common/ExportDropdown";
import Loader from "../../components/common/Loader";
import Table from "../../components/common/Table";
import {
  getAllReportsApi,
  getAnalyticsReadingsApi,
} from "../../redux/reports/api";
import { useTheme } from "../../theme/ThemeContext";
import { formatSlotLabel } from "../../utils/constants";
import {
  formatDate,
  getReportPeriodLabels,
  getSlotSortIndex,
  todayISO,
} from "../../utils/dateUtils";
import GlucoseTrendChart from "./components/GlucoseTrendChart";
import PeriodComparisonChart from "./components/PeriodComparisonChart";
import RangeDistributionChart from "./components/RangeDistributionChart";
import ReportKpiCard from "./components/ReportKpiCard";
import SlotAverageChart from "./components/SlotAverageChart";
import {
  buildDailyTrendSeries,
  buildPeriodComparisonSeries,
  buildRangeDistribution,
  buildSlotAveragesSeries,
  computeAverageDelta,
  formatShortDate,
  getAnalyticsDateBounds,
  TIMEFRAME_OPTIONS,
} from "./reportAnalytics";

const SLOT_ICONS = {
  MORNING: Sunrise,
  AFTER_BREAKFAST: Coffee,
  AFTER_LUNCH: Utensils,
  AFTER_DINNER: Moon,
};

const renderSlotCell = (slot) => {
  const Icon = SLOT_ICONS[slot];
  return (
    <span className="slot-cell">
      {Icon && (
        <span className="slot-icon-badge" aria-hidden="true">
          <Icon size={15} strokeWidth={1.9} />
        </span>
      )}
      <span>{formatSlotLabel(slot)}</span>
    </span>
  );
};

const Reports = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [searchParams] = useSearchParams();
  const dailyDetailsRef = useRef(null);
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [timeframe, setTimeframe] = useState("30");
  const [exportNotice, setExportNotice] = useState(null); // { type: "success" | "error", message: string }

  useEffect(() => {
    if (searchParams.get("view") === "daily" && dailyDetailsRef.current) {
      dailyDetailsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [searchParams]);

  const {
    getDailyReportLoading,
    getDailyReportData,
    getDailyReportError,
    getMtdReportLoading,
    getMtdReportData,
    getMtdReportError,
    getMonthlyReportLoading,
    getMonthlyReportData,
    getMonthlyReportError,
    getAnalyticsLoading,
    getAnalyticsData,
    getAnalyticsError,
  } = useSelector((state) => state.reports);

  useEffect(() => {
    if (selectedDate) {
      dispatch(getAllReportsApi(selectedDate));
    }
  }, [dispatch, selectedDate]);

  const analyticsBounds = useMemo(
    () => getAnalyticsDateBounds(timeframe, selectedDate),
    [timeframe, selectedDate]
  );

  useEffect(() => {
    dispatch(getAnalyticsReadingsApi(analyticsBounds));
  }, [dispatch, analyticsBounds]);

  useEffect(() => {
    if (!exportNotice || exportNotice.type === "error") return undefined;
    const timer = setTimeout(() => setExportNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [exportNotice]);

  const labels = getReportPeriodLabels(selectedDate);
  const dailyReadings = useMemo(
    () =>
      [...(getDailyReportData?.readings || [])].sort(
        (a, b) => getSlotSortIndex(a.slot) - getSlotSortIndex(b.slot)
      ),
    [getDailyReportData]
  );

  const trendSeries = useMemo(
    () => buildDailyTrendSeries(getAnalyticsData),
    [getAnalyticsData]
  );

  const slotSeries = useMemo(
    () => buildSlotAveragesSeries(getAnalyticsData),
    [getAnalyticsData]
  );

  const rangeDistribution = useMemo(
    () => buildRangeDistribution(getAnalyticsData, theme),
    [getAnalyticsData, theme]
  );

  const periodComparison = useMemo(
    () =>
      buildPeriodComparisonSeries(
        getDailyReportData,
        getMtdReportData,
        getMonthlyReportData
      ),
    [getDailyReportData, getMtdReportData, getMonthlyReportData]
  );

  const dailyVsMtdDelta = useMemo(
    () =>
      computeAverageDelta(
        getDailyReportData?.average,
        getMtdReportData?.average
      ),
    [getDailyReportData, getMtdReportData]
  );

  const mtdVsPrevDelta = useMemo(
    () =>
      computeAverageDelta(
        getMtdReportData?.average,
        getMonthlyReportData?.average
      ),
    [getMtdReportData, getMonthlyReportData]
  );

  const timeframeLabel = useMemo(() => {
    if (timeframe === "all") return "All recorded dates";
    if (analyticsBounds.startDate && analyticsBounds.endDate) {
      return `${formatShortDate(analyticsBounds.startDate)} – ${formatShortDate(
        analyticsBounds.endDate
      )}`;
    }
    return "Selected period";
  }, [timeframe, analyticsBounds]);

  const formatAvg = (raw) =>
    raw !== null && raw !== undefined && Number.isFinite(Number(raw))
      ? Number(raw).toFixed(1)
      : null;

  const inRangeCount =
    rangeDistribution.segments.find((s) => s.key === "normal")?.value ?? 0;

  const reportSummarySections = [
    {
      title: "Daily",
      range: labels.daily,
      highest: getDailyReportData?.highest ?? "—",
      lowest: getDailyReportData?.lowest ?? "—",
      average: formatAvg(getDailyReportData?.average) ?? "—",
      count: getDailyReportData?.count ?? 0,
    },
    {
      title: "Month-to-date",
      range: labels.monthToDate,
      highest: getMtdReportData?.highest ?? "—",
      lowest: getMtdReportData?.lowest ?? "—",
      average: formatAvg(getMtdReportData?.average) ?? "—",
      count: getMtdReportData?.count ?? 0,
    },
    {
      title: "Previous month",
      range: labels.previousMonth,
      highest: getMonthlyReportData?.highest ?? "—",
      lowest: getMonthlyReportData?.lowest ?? "—",
      average: formatAvg(getMonthlyReportData?.average) ?? "—",
      count: getMonthlyReportData?.count ?? 0,
    },
  ];

  const reportExportColumns = [
    { key: "date", header: "Date", accessor: () => formatDate(selectedDate) },
    { key: "slot", header: "Slot", accessor: (row) => formatSlotLabel(row.slot) },
    { key: "value", header: "Value (mg/dl)", accessor: (row) => row.value },
  ];

  const anyError =
    getDailyReportError ||
    getMtdReportError ||
    getMonthlyReportError ||
    getAnalyticsError;

  const handleRetryAll = () => {
    dispatch(getAllReportsApi(selectedDate));
    dispatch(getAnalyticsReadingsApi(analyticsBounds));
  };

  const handleTrendDateSelect = (nextDate) => {
    setSelectedDate(nextDate);
    if (dailyDetailsRef.current) {
      dailyDetailsRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  };

  const handleSlotDrillDown = (slot) => {
    navigate(`/readings?slot=${encodeURIComponent(slot)}`);
  };

  const dailyColumns = [
    {
      key: "slot",
      title: "Slot",
      render: (row) => renderSlotCell(row.slot),
    },
    {
      key: "value",
      title: "Value (mg/dl)",
      cellClassName: "value",
      dataIndex: "value",
    },
  ];

  return (
    <div className="reports-page-layout">
      <div className="page-head reports-head">
        <div>
          <h1>Reports &amp; Analytics</h1>
          <p>
            Track glucose trends, compare periods, and inspect your target range.
          </p>
        </div>

        <div className="report-date">
          <div className="timeframe-control" role="tablist" aria-label="Analytics range">
            {TIMEFRAME_OPTIONS.map((opt) => {
              const active = timeframe === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`timeframe-pill ${active ? "is-active" : ""}`}
                  onClick={() => setTimeframe(opt.id)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <DatePicker
            id="reportDate"
            value={selectedDate}
            max={todayISO()}
            clearable={false}
            onChange={(nextDate) => setSelectedDate(nextDate || todayISO())}
          />

          <ExportDropdown
            data={dailyReadings}
            columns={reportExportColumns}
            filename={`sweety_report_${selectedDate}`}
            title="Glucose Summary Report"
            subtitle={`Selected date: ${formatDate(selectedDate)}`}
            summarySections={reportSummarySections}
            loading={
              getDailyReportLoading ||
              getMtdReportLoading ||
              getMonthlyReportLoading
            }
            onSuccess={(format) =>
              setExportNotice({
                type: "success",
                message: `Report downloaded as ${format.toUpperCase()}.`,
              })
            }
            onError={(msg) =>
              setExportNotice({
                type: "error",
                message: msg,
              })
            }
          />
        </div>
      </div>

      {exportNotice?.message && (
        <div
          className={`notice ${
            exportNotice.type === "error" ? "errorbox" : "okbox"
          }`}
          role={exportNotice.type === "error" ? "alert" : "status"}
        >
          {exportNotice.message}
        </div>
      )}

      {anyError && (
        <div className="notice errorbox reports-error-banner" role="alert">
          <span>
            Some report data could not be loaded. Please check your connection
            and try again.
          </span>
          <Button variant="outlined" onClick={handleRetryAll}>
            Retry
          </Button>
        </div>
      )}

      <div className="kpi-grid">
        <ReportKpiCard
          title="Daily Average"
          range={labels.daily}
          value={
            Number(getDailyReportData?.count) > 0
              ? formatAvg(getDailyReportData?.average)
              : null
          }
          delta={dailyVsMtdDelta}
          deltaLabel="vs MTD"
          icon={Calendar}
          accent
          loading={getDailyReportLoading}
          error={getDailyReportError}
          emptyText="No readings on this date"
          metaItems={[
            { label: "High", value: getDailyReportData?.highest ?? "—" },
            { label: "Low", value: getDailyReportData?.lowest ?? "—" },
            { label: "Count", value: getDailyReportData?.count ?? 0 },
          ]}
        />

        <ReportKpiCard
          title="Month-to-Date"
          range={labels.monthToDate}
          value={
            Number(getMtdReportData?.count) > 0
              ? formatAvg(getMtdReportData?.average)
              : null
          }
          delta={mtdVsPrevDelta}
          deltaLabel="vs prev. month"
          icon={CalendarDays}
          loading={getMtdReportLoading}
          error={getMtdReportError}
          emptyText="No readings this month"
          metaItems={[
            { label: "High", value: getMtdReportData?.highest ?? "—" },
            { label: "Low", value: getMtdReportData?.lowest ?? "—" },
            { label: "Count", value: getMtdReportData?.count ?? 0 },
          ]}
        />

        <ReportKpiCard
          title="Previous Month"
          range={labels.previousMonth}
          value={
            Number(getMonthlyReportData?.count) > 0
              ? formatAvg(getMonthlyReportData?.average)
              : null
          }
          icon={CalendarRange}
          loading={getMonthlyReportLoading}
          error={getMonthlyReportError}
          emptyText="No readings last month"
          metaItems={[
            { label: "High", value: getMonthlyReportData?.highest ?? "—" },
            { label: "Low", value: getMonthlyReportData?.lowest ?? "—" },
            { label: "Count", value: getMonthlyReportData?.count ?? 0 },
          ]}
        />

        <ReportKpiCard
          title="Time in Range"
          range={`${timeframeLabel} (70–140)`}
          value={
            rangeDistribution.total > 0
              ? rangeDistribution.timeInRangePct.toFixed(1)
              : null
          }
          unit="%"
          icon={Target}
          loading={getAnalyticsLoading}
          error={getAnalyticsError}
          emptyText="No readings in range"
          metaItems={[
            { label: "In Range", value: inRangeCount },
            { label: "Total", value: rangeDistribution.total },
            { label: "Target", value: "70–140" },
          ]}
        />
      </div>

      <div className="analytics-grid">
        <GlucoseTrendChart
          data={trendSeries}
          loading={getAnalyticsLoading}
          error={getAnalyticsError}
          selectedDate={selectedDate}
          onSelectDate={handleTrendDateSelect}
          timeframeLabel={timeframeLabel}
        />

        <SlotAverageChart
          data={slotSeries}
          loading={getAnalyticsLoading}
          error={getAnalyticsError}
          onSelectSlot={handleSlotDrillDown}
        />

        <RangeDistributionChart
          distribution={rangeDistribution}
          loading={getAnalyticsLoading}
          error={getAnalyticsError}
        />

        <PeriodComparisonChart
          data={periodComparison}
          loading={
            getDailyReportLoading ||
            getMtdReportLoading ||
            getMonthlyReportLoading
          }
          error={
            getDailyReportError ||
            getMtdReportError ||
            getMonthlyReportError
          }
        />
      </div>

      <div className="reports-daily-head" ref={dailyDetailsRef}>
        <h2 className="section-title">
          Daily details{" "}
          <span className="muted">· {formatDate(selectedDate)}</span>
        </h2>
        <Link
          to={`/readings?date=${selectedDate}`}
          className="reports-drill-link"
        >
          <span>View in Readings</span>
          <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>

      {getDailyReportLoading ? (
        <div className="panel">
          <Loader message="Loading daily details..." />
        </div>
      ) : dailyReadings.length > 0 ? (
        <div className="panel table-container">
          <Table
            compact
            columns={dailyColumns}
            data={dailyReadings}
            rowKey={(row, idx) => row.id ?? row._id ?? `${row.slot}-${idx}`}
          />
        </div>
      ) : (
        <div className="empty-report">
          No readings for this date. Add a reading to see your daily details
          here.
        </div>
      )}
    </div>
  );
};

export default Reports;
