import React, { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import Table from "../../components/common/Table";
import { deleteReadingResponseClear } from "../../redux/readings/action";
import { deleteReadingApi, getReadingsApi } from "../../redux/readings/api";
import {
  DATE_FILTER_OPTIONS,
  DEFAULT_PAGE_SIZE,
  formatSlotLabel,
} from "../../utils/constants";
import { formatDate, getRangeFromDays } from "../../utils/dateUtils";
import DeleteReadingModal from "./components/DeleteReadingModal";
import ReadingForm from "./ReadingForm";

const Readings = () => {
  const dispatch = useDispatch();
  const {
    getReadingsLoading,
    getReadingsData,
    getReadingsError,
    pagination,
    deleteReadingLoading,
    deleteReadingError,
  } = useSelector((state) => state.readings);

  const [dateRange, setDateRange] = useState("all");
  const [exactDate, setExactDate] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingReading, setDeletingReading] = useState(null);
  const [statusNotice, setStatusNotice] = useState("");

  const fetchReadings = useCallback(
    (targetPage = page) => {
      const { startDate, endDate } = getRangeFromDays(dateRange);
      return dispatch(
        getReadingsApi({
          page: targetPage,
          limit: DEFAULT_PAGE_SIZE,
          date: exactDate || undefined,
          startDate: exactDate ? undefined : startDate || undefined,
          endDate: exactDate ? undefined : endDate || undefined,
        })
      );
    },
    [dispatch, page, dateRange, exactDate]
  );

  useEffect(() => {
    fetchReadings(page);
  }, [fetchReadings, page]);

  useEffect(() => {
    if (!statusNotice) return undefined;
    const timer = setTimeout(() => setStatusNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [statusNotice]);

  const handleRangeChange = (event) => {
    setDateRange(event.target.value);
    setExactDate("");
    setPage(1);
  };

  const handleExactDateChange = (event) => {
    setExactDate(event.target.value);
    setPage(1);
  };

  const handleClearFilters = () => {
    setDateRange("all");
    setExactDate("");
    setPage(1);
  };

  const openAddModal = () => {
    setEditingReading(null);
    setFormOpen(true);
  };

  const openEditModal = (reading) => {
    setEditingReading(reading);
    setFormOpen(true);
  };

  const closeFormModal = () => {
    setFormOpen(false);
    setEditingReading(null);
  };

  const handleFormSuccess = () => {
    setStatusNotice(
      editingReading
        ? "Reading updated successfully."
        : "Reading saved successfully."
    );
    fetchReadings(page);
  };

  const openDeleteModal = (reading) => {
    dispatch(deleteReadingResponseClear());
    setDeletingReading(reading);
  };

  const closeDeleteModal = () => {
    dispatch(deleteReadingResponseClear());
    setDeletingReading(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingReading?.id) return;
    const result = await dispatch(deleteReadingApi(deletingReading.id));
    if (result.ok) {
      setDeletingReading(null);
      setStatusNotice("Reading deleted successfully.");
      const nextPage =
        getReadingsData.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        fetchReadings(nextPage);
      }
    }
  };

  const columns = [
    {
      key: "date",
      title: "Date",
      render: (row) => formatDate(row.date),
    },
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
    {
      key: "actions",
      title: "Actions",
      render: (row) => (
        <div className="actions">
          <button
            type="button"
            className="icon-btn"
            title="Edit reading"
            aria-label="Edit reading"
            onClick={() => openEditModal(row)}
          >
            ✎
          </button>
          <button
            type="button"
            className="icon-btn delete"
            title="Delete reading"
            aria-label="Delete reading"
            onClick={() => openDeleteModal(row)}
          >
            ⌫
          </button>
        </div>
      ),
    },
  ];

  const hasActiveFilters = dateRange !== "all" || Boolean(exactDate);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Your Readings</h1>
          <p>Keep track of your daily blood glucose levels.</p>
        </div>
        <Button variant="primary" onClick={openAddModal}>
          ＋ Add reading
        </Button>
      </div>

      {statusNotice && (
        <div className="notice okbox" role="status">
          {statusNotice}
        </div>
      )}

      <div className="toolbar">
        <label htmlFor="dateFilter">Date filter</label>
        <select
          id="dateFilter"
          value={dateRange}
          onChange={handleRangeChange}
        >
          {DATE_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          id="specificDate"
          aria-label="Filter by exact date"
          value={exactDate}
          onChange={handleExactDateChange}
        />

        <Button
          variant="secondary"
          onClick={handleClearFilters}
          disabled={!hasActiveFilters}
        >
          Clear
        </Button>
      </div>

      <div className="panel">
        {getReadingsLoading ? (
          <Loader message="Loading your readings..." />
        ) : getReadingsError?.message ? (
          <div style={{ padding: "28px", textAlign: "center" }}>
            <div className="notice errorbox" role="alert" style={{ textAlign: "left" }}>
              {getReadingsError.message}
            </div>
            <Button variant="secondary" onClick={() => fetchReadings(page)}>
              Try again
            </Button>
          </div>
        ) : getReadingsData.length === 0 ? (
          <EmptyState
            icon="♧"
            title={hasActiveFilters ? "No matching readings" : "No readings yet"}
            description={
              hasActiveFilters
                ? "Try clearing your date filter to see all readings."
                : "Start tracking your blood glucose today."
            }
            actionLabel={
              hasActiveFilters ? "Clear filters" : "Add your first reading"
            }
            onAction={hasActiveFilters ? handleClearFilters : openAddModal}
          />
        ) : (
          <>
            <Table
              columns={columns}
              data={getReadingsData}
              rowKey={(row, idx) => row.id ?? `${row.date}-${row.slot}-${idx}`}
            />
            <Pagination
              page={pagination.page}
              limit={pagination.limit}
              total={pagination.total}
              totalPages={pagination.totalPages}
              onPageChange={(nextPage) => setPage(nextPage)}
              itemLabel="readings"
            />
          </>
        )}
      </div>

      <ReadingForm
        isOpen={formOpen}
        onClose={closeFormModal}
        onSuccess={handleFormSuccess}
        editingReading={editingReading}
        existingReadings={getReadingsData}
      />

      <DeleteReadingModal
        isOpen={Boolean(deletingReading)}
        reading={deletingReading}
        loading={deleteReadingLoading}
        errorMessage={deleteReadingError?.message || ""}
        onCancel={closeDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default Readings;
