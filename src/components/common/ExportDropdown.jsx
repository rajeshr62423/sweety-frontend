import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
} from "lucide-react";
import { exportToCSV } from "../../utils/exporters/CSVExporter";
import { exportToPDF } from "../../utils/exporters/PDFExporter";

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
  const [isOpen, setIsOpen] = useState(false);
  const [align, setAlign] = useState("right");
  const [scope, setScope] = useState("filtered");
  const [exportingFormat, setExportingFormat] = useState(null);

  const updateAlignment = () => {
    if (!wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    const popoverWidth = Math.min(248, window.innerWidth - 24);
    // Flip to left-aligned when right-aligning would overflow the left viewport edge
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

  const handleRunExport = async (format) => {
    setIsOpen(false);
    setExportingFormat(format);

    try {
      let result;

      if (typeof onExport === "function") {
        result = await onExport(format, scope);
      } else if (format === "csv") {
        result = exportToCSV({ data, columns, filename });
      } else if (format === "pdf") {
        result = exportToPDF({
          data,
          columns,
          filename,
          title,
          subtitle,
          summarySections,
          orientation,
        });
      }

      if (onSuccess && result?.ok !== false) {
        onSuccess(format, result);
      }
    } catch (error) {
      if (onError) {
        onError(error?.message || `Failed to export ${format.toUpperCase()}.`);
      }
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <div className="export-wrap" ref={wrapperRef}>
      <button
        type="button"
        className={`export-trigger ${isOpen ? "open" : ""}`.trim()}
        disabled={disabled || busy}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => {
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
                onClick={() => handleRunExport("csv")}
              >
                <span className="export-file-badge">
                  <FileSpreadsheet size={16} strokeWidth={1.9} />
                </span>
                <span className="export-item-text">
                  <span className="export-item-title">Download CSV</span>
                  <span className="export-item-sub">UTF-8 spreadsheet (.csv)</span>
                </span>
              </button>
            )}

            {formats.includes("pdf") && (
              <button
                type="button"
                role="menuitem"
                className="export-menu-item"
                onClick={() => handleRunExport("pdf")}
              >
                <span className="export-file-badge">
                  <FileText size={16} strokeWidth={1.9} />
                </span>
                <span className="export-item-text">
                  <span className="export-item-title">Download PDF</span>
                  <span className="export-item-sub">Formatted report (.pdf)</span>
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportDropdown;
