import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { formatFileSize } from "../../utils/exporters/CSVExporter";
import BaseModal from "./BaseModal";
import Button from "./Button";
import ModalContent from "./ModalContent";
import ModalFooter from "./ModalFooter";
import ModalHeader from "./ModalHeader";

const FORMAT_META = {
  csv: {
    label: "Excel / CSV",
    short: "CSV",
    icon: FileSpreadsheet,
    desc: "UTF-8 spreadsheet (.csv)",
  },
  pdf: {
    label: "PDF Document",
    short: "PDF",
    icon: FileText,
    desc: "Formatted printable report (.pdf)",
  },
};

/**
 * Reusable export progress, success, and error dialog shared across PDF & Excel/CSV exports.
 * - Never fakes percentage progress: shows a determinate bar only when real progress is provided.
 * - Never shows 100% until generation actually completes (`status === "success"`).
 * - Does not auto-download; requires an explicit click on the Download button.
 */
const ExportStatusDialog = ({
  isOpen,
  status = "generating", // "generating" | "success" | "error"
  format = "pdf",
  reportName = "Report",
  statusMessage = "",
  progress = null, // real 0-100 number | null (indeterminate)
  result = null, // { filename, rowCount, sizeBytes, blob }
  downloaded = false,
  errorMessage = "",
  onDownload,
  onRetry,
  onClose,
}) => {
  const isGenerating = status === "generating";
  const isSuccess = status === "success";
  const isError = status === "error";

  const meta = FORMAT_META[format] || FORMAT_META.pdf;
  const FormatIcon = meta.icon;

  // Never show 100% while still generating
  const hasRealProgress =
    isGenerating && typeof progress === "number" && Number.isFinite(progress);
  const clampedProgress = hasRealProgress
    ? Math.max(0, Math.min(99, Math.round(progress)))
    : null;

  const dialogTitle = isSuccess
    ? "Export Ready"
    : isError
    ? "Export Failed"
    : "Preparing Export";

  const dialogDesc = isSuccess
    ? "Your file has been generated and is ready to download."
    : isError
    ? "We could not finish generating this file."
    : "Generating your report from the latest data.";

  const rowCount = Number(result?.rowCount ?? 0);
  const isEmptyReport = isSuccess && rowCount === 0;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      closeOnBackdrop={!isGenerating}
      closeOnEscape={!isGenerating}
      titleId="export-status-dialog-title"
      descriptionId="export-status-dialog-desc"
    >
      <ModalHeader
        title={dialogTitle}
        description={dialogDesc}
        onClose={onClose}
        titleId="export-status-dialog-title"
        descriptionId="export-status-dialog-desc"
      />

      <ModalContent>
        <div className="export-dialog-body" aria-live="polite">
          {/* Format & Report Summary Card */}
          <div className="export-dialog-meta">
            <span className="export-dialog-format-badge" aria-hidden="true">
              <FormatIcon size={20} strokeWidth={1.9} />
            </span>
            <div className="export-dialog-meta-text">
              <div className="export-dialog-report">{reportName}</div>
              <div className="export-dialog-sub">
                <span>{meta.label}</span>
                <span aria-hidden="true">·</span>
                <span>{meta.desc}</span>
              </div>
            </div>
          </div>

          {/* Generating State */}
          {isGenerating && (
            <div className="export-dialog-state is-generating" role="status">
              <div className="export-dialog-status-row">
                <Loader2
                  size={20}
                  strokeWidth={2.2}
                  className="spin-icon export-dialog-spinner"
                  aria-hidden="true"
                />
                <span className="export-dialog-status-text">
                  {statusMessage || `Generating ${meta.short} file...`}
                </span>
                {hasRealProgress && (
                  <strong className="export-dialog-pct">{clampedProgress}%</strong>
                )}
              </div>

              {hasRealProgress ? (
                <div
                  className="export-progress-track"
                  role="progressbar"
                  aria-valuenow={clampedProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Export progress"
                >
                  <div
                    className="export-progress-fill"
                    style={{ width: `${clampedProgress}%` }}
                  />
                </div>
              ) : (
                <p className="export-dialog-note">
                  You can safely close this dialog — the export will keep running without cancelling.
                </p>
              )}
            </div>
          )}

          {/* Success State */}
          {isSuccess && (
            <div className="export-dialog-state is-success" role="status">
              <div className="export-dialog-status-row">
                <CheckCircle2
                  size={20}
                  strokeWidth={2.1}
                  className="export-dialog-icon-success"
                  aria-hidden="true"
                />
                <span className="export-dialog-status-text">
                  {downloaded
                    ? "Download started. You can download again if needed."
                    : "File generated successfully."}
                </span>
              </div>

              <div className="export-dialog-file-card">
                <div className="export-dialog-file-row">
                  <span className="export-dialog-file-label">File name</span>
                  <strong className="export-dialog-filename">
                    {result?.filename || `export.${format}`}
                  </strong>
                </div>
                <div className="export-dialog-file-row">
                  <span className="export-dialog-file-label">Records</span>
                  <strong className="export-dialog-file-val">
                    {rowCount} record{rowCount === 1 ? "" : "s"}
                  </strong>
                </div>
                {result?.sizeBytes > 0 && (
                  <div className="export-dialog-file-row">
                    <span className="export-dialog-file-label">File size</span>
                    <strong className="export-dialog-file-val">
                      {formatFileSize(result.sizeBytes)}
                    </strong>
                  </div>
                )}
              </div>

              {isEmptyReport && (
                <div className="notice infobox" style={{ marginBottom: 0 }}>
                  No records matched your current filters. An empty {meta.short}{" "}
                  report was generated.
                </div>
              )}
            </div>
          )}

          {/* Error State */}
          {isError && (
            <div className="export-dialog-state is-error" role="alert">
              <div className="export-dialog-status-row">
                <AlertCircle
                  size={20}
                  strokeWidth={2.1}
                  className="export-dialog-icon-error"
                  aria-hidden="true"
                />
                <span className="export-dialog-status-text">
                  {errorMessage ||
                    `Unable to generate ${meta.short} export. Please try again.`}
                </span>
              </div>
            </div>
          )}
        </div>
      </ModalContent>

      <ModalFooter>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>

        {isSuccess && (
          <Button variant="primary" onClick={onDownload}>
            <Download size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>{downloaded ? "Download Again" : "Download"}</span>
          </Button>
        )}

        {isError && (
          <Button variant="primary" onClick={onRetry}>
            <RefreshCw size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>Retry Export</span>
          </Button>
        )}
      </ModalFooter>
    </BaseModal>
  );
};

export default ExportStatusDialog;
