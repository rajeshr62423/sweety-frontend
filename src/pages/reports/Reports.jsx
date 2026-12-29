import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import Table from "../../components/common/Table";
import { getAllReportsApi } from "../../redux/reports/api";
import { formatSlotLabel } from "../../utils/constants";
import {
  formatDate,
  getReportPeriodLabels,
  getSlotSortIndex,
  todayISO,
} from "../../utils/dateUtils";

const StatCard = ({ title, range, data, loading, error }) => {
  const hasStats = data && Number(data.count) > 0;
  const displayAverage =
    data?.average !== null && data?.average !== undefined
      ? Number(data.average).toFixed(1)
      : "—";

  return (
    <section className="panel stat-card">
      <h3>{title}</h3>
      <div className="stat-range">{range}</div>

      {loading ? (
        <div className="loader-wrap" style={{ minHeight: "120px", padding: "10px" }}>
          <span className="spinner sm dark" aria-hidden="true" />
        </div>
      ) : error?.message ? (
        <div className="notice errorbox" role="alert" style={{ marginBottom: 0 }}>
          {error.message}
        </div>
      ) : hasStats ? (
        <>
          <div className="stat-row">
            <span>Highest</span>
            <strong>{data.highest ?? "—"}</strong>
          </div>
          <div className="stat-row">
            <span>Lowest</span>
            <strong>{data.lowest ?? "—"}</strong>
          </div>
          <div className="stat-row">
            <span>Average</span>
            <strong>{displayAverage}</strong>
          </div>
          <div className="stat-row stat-count">
            <span>Count</span>
            <strong>{data.count}</strong>
          </div>
        </>
      ) : (
        <div className="empty-report">No readings in this period yet.</div>
      )}
    </section>
  );
};

const Reports = () => {
  const dispatch = useDispatch();
  const [selectedDate, setSelectedDate] = useState(todayISO());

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
  } = useSelector((state) => state.reports);

  useEffect(() => {
    if (selectedDate) {
      dispatch(getAllReportsApi(selectedDate));
    }
  }, [dispatch, selectedDate]);

  const labels = getReportPeriodLabels(selectedDate);
  const dailyReadings = [...(getDailyReportData?.readings || [])].sort(
    (a, b) => getSlotSortIndex(a.slot) - getSlotSortIndex(b.slot)
  );

  const anyError =
    getDailyReportError || getMtdReportError || getMonthlyReportError;

  const dailyColumns = [
    {
      key: "slot",
      title: "Slot",
      render: (row) => formatSlotLabel(row.slot),
    },
    {
      key: "value",
      title: "Value (mg/dl)",
      cellClassName: "value",
      dataIndex: "value",
    },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reports</h1>
          <p>Understand your glucose readings over time.</p>
        </div>

        <div className="report-date">
          <label className="muted" htmlFor="reportDate">
            Selected date
          </label>
          <input
            id="reportDate"
            type="date"
            max={todayISO()}
            value={selectedDate}
            onChange={(event) =>
              setSelectedDate(event.target.value || todayISO())
            }
          />
        </div>
      </div>

      {anyError && (
        <div
          className="notice errorbox"
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <span>
            Some report data could not be loaded. Please check your connection
            and try again.
          </span>
          <Button
            variant="secondary"
            onClick={() => dispatch(getAllReportsApi(selectedDate))}
          >
            Retry
          </Button>
        </div>
      )}

      <div className="report-grid">
        <StatCard
          title="Daily"
          range={labels.daily}
          data={getDailyReportData}
          loading={getDailyReportLoading}
          error={getDailyReportError}
        />

        <StatCard
          title="Month-to-date"
          range={labels.monthToDate}
          data={getMtdReportData}
          loading={getMtdReportLoading}
          error={getMtdReportError}
        />

        <StatCard
          title="Monthly · Previous month"
          range={labels.previousMonth}
          data={getMonthlyReportData}
          loading={getMonthlyReportLoading}
          error={getMonthlyReportError}
        />
      </div>

      <h2 className="section-title">
        Daily details{" "}
        <span className="muted">· {formatDate(selectedDate)}</span>
      </h2>

      {getDailyReportLoading ? (
        <div className="panel">
          <Loader message="Loading daily details..." />
        </div>
      ) : dailyReadings.length > 0 ? (
        <div className="panel">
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
    </>
  );
};

export default Reports;
