import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
} from "lucide-react";
import {
  exportToCSV,
  triggerBlobDownload,
} from "../../utils/exporters/CSVExporter";
import { exportToPDF } from "../../utils/exporters/PDFExporter";
import ExportStatusDialog from "./ExportStatusDialog";

function formatExportError(error, format) {
  if (error?.code === "ECONNABORTED" || /timeout/i.test(error?.message || "")) {
    return "The export request timed out. Please try again.";
  }
  if (
    error?.code === "ERR_NETWORK" ||
    (!error?.response && /network/i.test(error?.message || ""))
  ) {
    return "Network error while preparing your export. Check your connection and retry.";
  }
  const apiMessage = error?.response?.data?.message;
  if (apiMessage) return apiMessage;
  return error?.message || `Failed to generate ${format.toUpperCase()} export.`;
}

const ExportDropdown = ({
  data = [],
  columns = [],
  filename = "report",
  title = "Report",
  subtitle = "",
  summarySections = [],
  orientation = "portrait",
  formats = ["csv", "pdf"],
  loading = false,
  disabled = false,
  onExport,
  onSuccess,
  onError,
  showScope = false,
}) => {
  const wrapperRef = useRef(null);
  const inFlightRef = useRef(false);
  const dialogVisibleRef = useRef(false);
  const lastExportRef = useRef({ format: "pdf", scope: "filtered" });

  const [isOpen, setIsOpen] = useState(false);
  const [align, setAlign] = useState("right");
  const [scope, setScope] = useState("filtered");
  const [exportingFormat, setExportingFormat] = useState(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [exportStatus, setExportStatus] = useState("generating"); // "generating" | "success" | "error"
  const [dialogFormat, setDialogFormat] = useState("pdf");
  const [statusMessage, setStatusMessage] = useState("");
  const [progress, setProgress] = useState(null);
  const [exportResult, setExportResult] = useState(null);
  const [exportError, setExportError] = useState("");
  const [downloaded, setDownloaded] = useState(false);

  dialogVisibleRef.current = dialogOpen;

  const updateAlignment = () => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const popoverWidth = Math.min(256, window.innerWidth - 24);
    setAlign(rect.right - popoverWidth < 12 ? "left" : "right");
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    updateAlignment();
    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("resize", updateAlignment);
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("resize", updateAlignment);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const busy = loading || Boolean(exportingFormat);

  const handleRunExport = async (format, requestedScope = scope) => {
    // Hard synchronous lock prevents rapid double-clicks from firing duplicate exports
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    lastExportRef.current = { format, scope: requestedScope };
    setIsOpen(false);
    setExportingFormat(format);
    setDialogFormat(format);
    setExportStatus("generating");
    setStatusMessage(
      typeof onExport === "function"
        ? "Fetching records from server..."
        : format === "csv"
        ? "Preparing Excel / CSV spreadsheet..."
        : "Generating PDF document..."
    );
    setProgress(null);
    setExportResult(null);
    setExportError("");
    setDownloaded(false);
    setDialogOpen(true);

    try {
      // Yield one animation frame so the spinner renders before synchronous jsPDF/CSV encoding
      await new Promise((resolve) => requestAnimationFrame(resolve));

      let result;

      if (typeof onExport === "function") {
        result = await onExport(format, requestedScope, {
          autoDownload: false,
          onStage: (msg) => setStatusMessage(msg),
          onProgress: (pct) => {
            if (typeof pct === "number" && Number.isFinite(pct)) {
              setProgress(Math.max(0, Math.min(99, Math.round(pct))));
            }
          },
        });
      } else if (format === "csv") {
        result = exportToCSV({
          data,
          columns,
          filename,
          autoDownload: false,
        });
      } else if (format === "pdf") {
        result = exportToPDF({
          data,
          columns,
          filename,
          title,
          subtitle,
          summarySections,
          orientation,
          autoDownload: false,
        });
      }

      if (!result || result.ok === false || !(result.blob instanceof Blob) || result.blob.size === 0) {
        throw new Error(`Unable to generate a valid ${format.toUpperCase()} file.`);
      }

      setProgress(null);
      setExportResult(result);
      setExportStatus("success");
      setStatusMessage("File generated successfully.");

      // If the user dismissed the dialog while it was generating, re-open so they can download it
      if (!dialogVisibleRef.current) {
        setDialogOpen(true);
      }
    } catch (error) {
      const message = formatExportError(error, format);
      setProgress(null);
      setExportError(message);
      setExportStatus("error");

      if (!dialogVisibleRef.current) {
        setDialogOpen(true);
      }
    } finally {
      inFlightRef.current = false;
      setExportingFormat(null);
    }
  };

  const handleDownloadClick = () => {
    if (!exportResult?.blob || !exportResult?.filename) return;
    try {
      triggerBlobDownload(exportResult.blob, exportResult.filename);
      setDownloaded(true);
      if (onSuccess) {
        onSuccess(dialogFormat, exportResult);
      }
    } catch (error) {
      const message = formatExportError(error, dialogFormat);
      setExportError(message);
      setExportStatus("error");
      if (onError) {
        onError(message);
      }
    }
  };

  const handleRetry = () => {
    const { format, scope: prevScope } = lastExportRef.current;
    handleRunExport(format, prevScope);
  };

  const handleCloseDialog = () => {
    // Closing safely hides the dialog without aborting any in-flight export
    setDialogOpen(false);
  };

  return (
    <>
      <div className="export-wrap" ref={wrapperRef}>
        <button
          type="button"
          className={`export-trigger ${isOpen ? "open" : ""}`.trim()}
          disabled={disabled || busy}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={() => {
            if (busy) return;
            if (!isOpen) updateAlignment();
            setIsOpen((prev) => !prev);
          }}
        >
          {busy ? (
            <Loader2 size={16} strokeWidth={2} className="spin-icon" aria-hidden="true" />
          ) : (
            <Download size={16} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{busy ? "Exporting..." : "Export"}</span>
          <ChevronDown
            size={14}
            strokeWidth={2}
            className={`cselect-chevron ${isOpen ? "rotated" : ""}`.trim()}
            aria-hidden="true"
          />
        </button>

        {isOpen && (
          <div
            className={`export-popover ${align === "left" ? "align-left" : ""}`.trim()}
            role="menu"
            aria-label="Export options"
          >
            <div className="export-popover-title">Export Data</div>

            {showScope && (
              <div className="export-scope-row" role="radiogroup" aria-label="Export scope">
                <button
                  type="button"
                  role="radio"
                  aria-checked={scope === "filtered"}
                  className={`export-scope-btn ${scope === "filtered" ? "active" : ""}`.trim()}
                  onClick={() => setScope("filtered")}
                >
                  Filtered
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={scope === "all"}
                  className={`export-scope-btn ${scope === "all" ? "active" : ""}`.trim()}
                  onClick={() => setScope("all")}
                >
                  All records
                </button>
              </div>
            )}

            <div className="export-menu-list">
              {formats.includes("csv") && (
                <button
                  type="button"
                  role="menuitem"
                  className="export-menu-item"
                  disabled={busy}
                  onClick={() => handleRunExport("csv")}
                >
                  <span className="export-file-badge">
                    <FileSpreadsheet size={16} strokeWidth={1.9} />
                  </span>
                  <span className="export-item-text">
                    <span className="export-item-title">Excel / CSV</span>
                    <span className="export-item-sub">UTF-8 spreadsheet (.csv)</span>
                  </span>
                </button>
              )}

              {formats.includes("pdf") && (
                <button
                  type="button"
                  role="menuitem"
                  className="export-menu-item"
                  disabled={busy}
                  onClick={() => handleRunExport("pdf")}
                >
                  <span className="export-file-badge">
                    <FileText size={16} strokeWidth={1.9} />
                  </span>
                  <span className="export-item-text">
                    <span className="export-item-title">PDF Document</span>
                    <span className="export-item-sub">Formatted report (.pdf)</span>
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <ExportStatusDialog
        isOpen={dialogOpen}
        status={exportStatus}
        format={dialogFormat}
        reportName={title}
        statusMessage={statusMessage}
        progress={progress}
        result={exportResult}
        downloaded={downloaded}
        errorMessage={exportError}
        onDownload={handleDownloadClick}
        onRetry={handleRetry}
        onClose={handleCloseDialog}
      />
    </>
  );
};

export default ExportDropdown;
