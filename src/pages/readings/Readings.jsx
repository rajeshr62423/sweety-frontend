import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Coffee,
  Copy,
  Moon,
  Pencil,
  Plus,
  Search,
  Sunrise,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import Button from "../../components/common/Button";
import CustomSelect from "../../components/common/CustomSelect";
import DatePicker from "../../components/common/DatePicker";
import DateRangePicker from "../../components/common/DateRangePicker";
import EmptyState from "../../components/common/EmptyState";
import ExportDropdown from "../../components/common/ExportDropdown";
import FilterChip from "../../components/common/FilterChip";
import FilterPanel from "../../components/common/FilterPanel";
import FilterSection from "../../components/common/FilterSection";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import SortDropdown from "../../components/common/SortDropdown";
import Table from "../../components/common/Table";
import TableActionButton from "../../components/common/TableActionButton";
import TableActionMenu from "../../components/common/TableActionMenu";
import { deleteReadingResponseClear } from "../../redux/readings/action";
import { deleteReadingApi, getReadingsApi } from "../../redux/readings/api";
import axiosInstance from "../../services/axios";
import { exportToCSV } from "../../utils/exporters/CSVExporter";
import { exportToPDF } from "../../utils/exporters/PDFExporter";
import {
  DEFAULT_PAGE_SIZE,
  formatSlotLabel,
  SLOT_OPTIONS,
  SLOTS,
} from "../../utils/constants";
import { formatDate, getRangeFromDays, todayISO } from "../../utils/dateUtils";
import DeleteReadingModal from "./components/DeleteReadingModal";
import ReadingForm from "./ReadingForm";

const SLOT_ICONS = {
  MORNING: Sunrise,
  AFTER_BREAKFAST: Coffee,
  AFTER_LUNCH: Utensils,
  AFTER_DINNER: Moon,
};

const SORT_OPTIONS = [
  { sort: "date", order: "DESC", label: "Newest date" },
  { sort: "date", order: "ASC", label: "Oldest date" },
  { sort: "value", order: "DESC", label: "Highest value" },
  { sort: "value", order: "ASC", label: "Lowest value" },
  { sort: "slot", order: "ASC", label: "Slot order" },
];

const Readings = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    getReadingsLoading,
    getReadingsData,
    getReadingsError,
    pagination,
    deleteReadingLoading,
    deleteReadingError,
  } = useSelector((state) => state.readings);

  const rangeFromUrl = searchParams.get("range");
  const dateFromUrl = searchParams.get("date");
  const slotFromUrl = searchParams.get("slot");
  const validSlotFromUrl = SLOTS.includes(slotFromUrl) ? slotFromUrl : "";
  const initialRangeBounds = useMemo(() => {
    if (["7", "30", "90"].includes(rangeFromUrl)) {
      return getRangeFromDays(rangeFromUrl);
    }
    return { startDate: "", endDate: "" };
  }, [rangeFromUrl]);

  const [exactDate, setExactDate] = useState(dateFromUrl || "");
  const [startDate, setStartDate] = useState(initialRangeBounds.startDate);
  const [endDate, setEndDate] = useState(initialRangeBounds.endDate);
  const [selectedSlot, setSelectedSlot] = useState(validSlotFromUrl);
  const [sort, setSort] = useState("date");
  const [order, setOrder] = useState("DESC");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  // Draft state inside FilterPanel (applied only when clicking "Apply Filters")
  const [draftSlot, setDraftSlot] = useState("");
  const [draftExactDate, setDraftExactDate] = useState("");
  const [draftStartDate, setDraftStartDate] = useState("");
  const [draftEndDate, setDraftEndDate] = useState("");
  const [draftSortKey, setDraftSortKey] = useState("date:DESC");

  const [formOpen, setFormOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingReading, setDeletingReading] = useState(null);
  const [statusNotice, setStatusNotice] = useState(null); // { type: "success" | "error", message: string }

  const skipUrlSyncRef = useRef(false);
  // Sync sidebar ?range=7|30, Quick Search ?date=YYYY-MM-DD, and Reports ?slot= links
  useEffect(() => {
    if (skipUrlSyncRef.current) {
      skipUrlSyncRef.current = false;
      return;
    }

    if (dateFromUrl && /^\d{4}-\d{2}-\d{2}$/.test(dateFromUrl)) {
      setExactDate(dateFromUrl);
      setStartDate("");
      setEndDate("");
      setPage(1);
    } else if (["7", "30", "90"].includes(rangeFromUrl)) {
      const bounds = getRangeFromDays(rangeFromUrl);
      setStartDate(bounds.startDate);
      setEndDate(bounds.endDate);
      setExactDate("");
      setPage(1);
    } else if (!rangeFromUrl && !dateFromUrl) {
      setExactDate("");
      setStartDate("");
      setEndDate("");
    }
  }, [rangeFromUrl, dateFromUrl]);

  useEffect(() => {
    setSelectedSlot(validSlotFromUrl);
    setPage(1);
  }, [validSlotFromUrl]);

  // Debounce live search query hitting backend ?search=
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchReadings = useCallback(
    (targetPage = page) => {
      return dispatch(
        getReadingsApi({
          page: targetPage,
          limit: DEFAULT_PAGE_SIZE,
          date: exactDate || undefined,
          startDate: exactDate ? undefined : startDate || undefined,
          endDate: exactDate ? undefined : endDate || undefined,
          slot: selectedSlot || undefined,
          sort,
          order,
          search: searchQuery || undefined,
        })
      );
    },
    [dispatch, page, exactDate, startDate, endDate, selectedSlot, sort, order, searchQuery]
  );

  useEffect(() => {
    fetchReadings(page);
  }, [fetchReadings, page]);

  useEffect(() => {
    if (!statusNotice || statusNotice.type === "error") return undefined;
    const timer = setTimeout(() => setStatusNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [statusNotice]);

  const handleOpenFilters = () => {
    setDraftSlot(selectedSlot);
    setDraftExactDate(exactDate);
    setDraftStartDate(startDate);
    setDraftEndDate(endDate);
    setDraftSortKey(`${sort}:${order}`);
  };

  const handleApplyFilters = () => {
    setSelectedSlot(draftSlot);
    setExactDate(draftExactDate);
    setStartDate(draftExactDate ? "" : draftStartDate);
    setEndDate(draftExactDate ? "" : draftEndDate);
    const [nextSort, nextOrder] = draftSortKey.split(":");
    setSort(nextSort || "date");
    setOrder(nextOrder || "DESC");
    setPage(1);
    const next = new URLSearchParams(searchParams);
    next.delete("range");
    if (draftSlot) next.set("slot", draftSlot);
    else next.delete("slot");
    if (draftExactDate) next.set("date", draftExactDate);
    else next.delete("date");
    if (next.toString() !== searchParams.toString()) {
      const urlDateRangeChanged =
        next.get("range") !== searchParams.get("range") ||
        next.get("date") !== searchParams.get("date");
      if (urlDateRangeChanged) skipUrlSyncRef.current = true;
      setSearchParams(next);
    }
  };

  const handleClearFilters = () => {
    setSelectedSlot("");
    setExactDate("");
    setStartDate("");
    setEndDate("");
    setSearchInput("");
    setSearchQuery("");
    setSort("date");
    setOrder("DESC");
    setPage(1);
    setSearchParams({});
  };

  const handleSortChange = ({ sort: nextSort, order: nextOrder }) => {
    setSort(nextSort);
    setOrder(nextOrder);
    setPage(1);
  };

  const activeFilterChips = [];
  if (selectedSlot) {
    activeFilterChips.push({
      key: "slot",
      label: `Slot: ${formatSlotLabel(selectedSlot)}`,
      onRemove: () => {
        setSelectedSlot("");
        setPage(1);
        if (searchParams.get("slot")) {
          const next = new URLSearchParams(searchParams);
          next.delete("slot");
          setSearchParams(next);
        }
      },
    });
  }
  if (exactDate) {
    activeFilterChips.push({
      key: "exactDate",
      label: `Date: ${formatDate(exactDate)}`,
      onRemove: () => {
        setExactDate("");
        setPage(1);
        if (searchParams.get("date")) {
          const next = new URLSearchParams(searchParams);
          next.delete("date");
          setSearchParams(next);
        }
      },
    });
  } else if (startDate || endDate) {
    const label =
      startDate && endDate
        ? `${formatDate(startDate)} – ${formatDate(endDate)}`
        : startDate
        ? `From ${formatDate(startDate)}`
        : `Until ${formatDate(endDate)}`;
    activeFilterChips.push({
      key: "range",
      label,
      onRemove: () => {
        setStartDate("");
        setEndDate("");
        setPage(1);
        setSearchParams({});
      },
    });
  }

  const activeFilterCount = activeFilterChips.length;
  const hasAnyFilter = activeFilterCount > 0 || Boolean(searchQuery);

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
    setStatusNotice({
      type: "success",
      message: editingReading
        ? "Reading updated successfully."
        : "Reading saved successfully.",
    });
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
      setStatusNotice({
        type: "success",
        message: "Reading deleted successfully.",
      });
      const nextPage =
        getReadingsData.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        fetchReadings(nextPage);
      }
    }
  };

  const handleCopyReading = async (reading) => {
    const text = `${formatDate(reading.date)} | ${formatSlotLabel(reading.slot)} | ${reading.value} mg/dl`;
    try {
      await navigator.clipboard.writeText(text);
      setStatusNotice({
        type: "success",
        message: "Reading copied to clipboard.",
      });
    } catch {
      setStatusNotice({
        type: "error",
        message: "Unable to copy reading.",
      });
    }
  };

  const exportColumns = useMemo(
    () => [
      { key: "date", header: "Date", accessor: (row) => formatDate(row.date) },
      { key: "slot", header: "Slot", accessor: (row) => formatSlotLabel(row.slot) },
      { key: "value", header: "Value (mg/dl)", accessor: (row) => row.value },
    ],
    []
  );

  const handleExportReadings = async (format, scope, options = {}) => {
    const { autoDownload = false, onProgress, onStage } = options;
    const params = { count: "all", sort, order };
    if (scope === "filtered") {
      if (exactDate) {
        params.date = exactDate;
      } else {
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
      }
      if (selectedSlot) params.slot = selectedSlot;
      if (searchQuery) params.search = searchQuery;
    }

    onStage?.("Fetching readings from server...");

    const response = await axiosInstance.get("/readings", {
      params,
      timeout: 15000,
      onDownloadProgress: (event) => {
        if (event.total && event.total > 0) {
          // Real transfer ratio capped below 100% until file generation completes
          const ratio = Math.round((event.loaded / event.total) * 90);
          onProgress?.(Math.min(90, ratio));
        }
      },
    });
    const rows = Array.isArray(response.data?.data) ? response.data.data : [];

    if (format === "csv") {
      onStage?.("Building Excel / CSV spreadsheet...");
      return exportToCSV({
        data: rows,
        columns: exportColumns,
        filename: "sweety_readings",
        autoDownload,
      });
    }

    onStage?.("Generating PDF document...");
    const subtitle =
      scope === "filtered" && hasAnyFilter
        ? `Filtered export (${rows.length} reading${rows.length === 1 ? "" : "s"})`
        : `All recorded readings (${rows.length} total)`;

    return exportToPDF({
      data: rows,
      columns: exportColumns,
      filename: "sweety_readings_report",
      title: "Blood Glucose Readings",
      subtitle,
      autoDownload,
    });
  };

  const sortSelectOptions = useMemo(
    () =>
      SORT_OPTIONS.map((opt) => ({
        value: `${opt.sort}:${opt.order}`,
        label: opt.label,
      })),
    []
  );

  const columns = [
    {
      key: "date",
      title: "Date",
      render: (row) => formatDate(row.date),
    },
    {
      key: "slot",
      title: "Slot",
      render: (row) => {
        const Icon = SLOT_ICONS[row.slot];
        return (
          <span className="slot-cell">
            {Icon && (
              <span className="slot-icon-badge" aria-hidden="true">
                <Icon size={15} strokeWidth={1.9} />
              </span>
            )}
            <span>{formatSlotLabel(row.slot)}</span>
          </span>
        );
      },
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
          <TableActionButton
            icon={<Pencil size={16} strokeWidth={1.9} />}
            label="Edit reading"
            onClick={() => openEditModal(row)}
          />
          <TableActionButton
            icon={<Trash2 size={16} strokeWidth={1.9} />}
            label="Delete reading"
            variant="danger"
            onClick={() => openDeleteModal(row)}
          />
          <TableActionMenu
            label="More reading actions"
            actions={[
              {
                label: "Edit reading",
                icon: <Pencil size={15} strokeWidth={1.9} />,
                onClick: () => openEditModal(row),
              },
              {
                label: "Copy details",
                icon: <Copy size={15} strokeWidth={1.9} />,
                onClick: () => handleCopyReading(row),
              },
              { separator: true },
              {
                label: "Delete reading",
                icon: <Trash2 size={15} strokeWidth={1.9} />,
                variant: "danger",
                onClick: () => openDeleteModal(row),
              },
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="table-page-layout">
      <div className="page-head">
        <div>
          <h1>Your Readings</h1>
          <p>Keep track of your daily blood glucose levels.</p>
        </div>
        <div className="page-head-actions">
          <ExportDropdown
            columns={exportColumns}
            filename="sweety_readings"
            title="Blood Glucose Readings"
            showScope
            disabled={getReadingsLoading}
            onExport={handleExportReadings}
            onSuccess={(format, result) =>
              setStatusNotice({
                type: "success",
                message: `Exported ${result?.rowCount ?? 0} reading${
                  result?.rowCount === 1 ? "" : "s"
                } as ${format.toUpperCase()}.`,
              })
            }
            onError={(msg) =>
              setStatusNotice({
                type: "error",
                message: msg,
              })
            }
          />
          <Button variant="primary" onClick={openAddModal}>
            <Plus size={17} strokeWidth={2.2} aria-hidden="true" />
            <span>Add reading</span>
          </Button>
        </div>
      </div>

      {statusNotice?.message && (
        <div
          className={`notice ${
            statusNotice.type === "error" ? "errorbox" : "okbox"
          }`}
          role={statusNotice.type === "error" ? "alert" : "status"}
        >
          {statusNotice.message}
        </div>
      )}

      {/* Modern Search + Filter + Sort Toolbar */}
      <div className="data-toolbar">
        <div className="toolbar-search">
          <Search size={16} strokeWidth={2} className="toolbar-search-icon" aria-hidden="true" />
          <input
            type="text"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search slot, value, or date..."
            aria-label="Search readings"
          />
          {searchInput && (
            <button
              type="button"
              className="sb-search-clear"
              onClick={() => setSearchInput("")}
              aria-label="Clear search"
            >
              <X size={14} strokeWidth={2} />
            </button>
          )}
        </div>

        <div className="toolbar-controls">
          <FilterPanel
            title="Filters"
            description="Refine your glucose readings"
            activeCount={activeFilterCount}
            onOpen={handleOpenFilters}
            onApply={handleApplyFilters}
            onReset={handleClearFilters}
          >
            <FilterSection title="Slot">
              <div className="filter-chips-row">
                <FilterChip
                  label="All"
                  active={draftSlot === ""}
                  onClick={() => setDraftSlot("")}
                />
                {SLOT_OPTIONS.map((opt) => (
                  <FilterChip
                    key={opt.value}
                    label={opt.label}
                    active={draftSlot === opt.value}
                    onClick={() => setDraftSlot(opt.value)}
                  />
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Date Range">
              <DateRangePicker
                startDate={draftStartDate}
                endDate={draftEndDate}
                maxDate={todayISO()}
                onChange={({ startDate: s, endDate: e }) => {
                  setDraftStartDate(s);
                  setDraftEndDate(e);
                  if (s || e) setDraftExactDate("");
                }}
              />
            </FilterSection>

            <FilterSection title="Exact Date">
              <DatePicker
                value={draftExactDate}
                max={todayISO()}
                placeholder="Pick a specific date"
                onChange={(nextDate) => {
                  setDraftExactDate(nextDate);
                  if (nextDate) {
                    setDraftStartDate("");
                    setDraftEndDate("");
                  }
                }}
              />
            </FilterSection>

            <FilterSection title="Sort By">
              <CustomSelect
                value={draftSortKey}
                options={sortSelectOptions}
                onChange={(val) => setDraftSortKey(val)}
              />
            </FilterSection>
          </FilterPanel>

          <SortDropdown
            options={SORT_OPTIONS}
            sort={sort}
            order={order}
            onChange={handleSortChange}
          />
        </div>
      </div>

      {/* Removable Active Filter Chips */}
      {activeFilterChips.length > 0 && (
        <div className="active-filters-bar">
          {activeFilterChips.map((chip) => (
            <FilterChip
              key={chip.key}
              label={chip.label}
              onRemove={chip.onRemove}
            />
          ))}
          <button
            type="button"
            className="clear-all-link"
            onClick={handleClearFilters}
          >
            Clear all
          </button>
        </div>
      )}

      <div className="panel table-container">
        {getReadingsLoading ? (
          <Loader message="Loading your readings..." />
        ) : getReadingsError?.message ? (
          <div style={{ padding: "28px", textAlign: "center" }}>
            <div className="notice errorbox" role="alert" style={{ textAlign: "left" }}>
              {getReadingsError.message}
            </div>
            <Button variant="outlined" onClick={() => fetchReadings(page)}>
              Try again
            </Button>
          </div>
        ) : getReadingsData.length === 0 ? (
          <EmptyState
            title={hasAnyFilter ? "No matching readings" : "No readings yet"}
            description={
              hasAnyFilter
                ? "Try clearing your search or filters to see all readings."
                : "Start tracking your blood glucose today."
            }
            actionLabel={
              hasAnyFilter ? "Clear filters" : "Add your first reading"
            }
            onAction={hasAnyFilter ? handleClearFilters : openAddModal}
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
    </div>
  );
};

export default Readings;
