import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatExportFilename, triggerBlobDownload } from "./CSVExporter";

/**
 * Reusable professional PDF exporter using jsPDF + jspdf-autotable.
 * Supports multi-page tables, repeating headers, wrapping, summary cards,
 * portrait/landscape orientations, and page numbering.
 */
export function exportToPDF({
  data = [],
  columns = [],
  filename = "report",
  title = "Sweety Report",
  subtitle = "",
  summarySections = [],
  orientation = "portrait",
  autoDownload = true,
}) {
  if (!Array.isArray(columns) || columns.length === 0) {
    throw new Error("No columns configured for PDF export.");
  }

  const doc = new jsPDF({
    orientation: orientation === "landscape" ? "landscape" : "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;
  let cursorY = 44;

  // Brand header bar
  doc.setFillColor(14, 19, 15);
  doc.roundedRect(marginX, cursorY - 22, 22, 22, 5, 5, "F");
  doc.setFillColor(231, 254, 85);
  doc.circle(marginX + 11, cursorY - 11, 5.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(14, 19, 15);
  doc.text("Sweety", marginX + 30, cursorY - 7);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(102, 107, 99);
  const generatedLabel = `Generated: ${new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })}`;
  doc.text(generatedLabel, pageWidth - marginX, cursorY - 7, {
    align: "right",
  });

  cursorY += 14;
  doc.setDrawColor(222, 222, 211);
  doc.setLineWidth(1);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);

  // Document title & subtitle
  cursorY += 24;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(14, 19, 15);
  doc.text(title, marginX, cursorY);

  if (subtitle) {
    cursorY += 16;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(102, 107, 99);
    doc.text(subtitle, marginX, cursorY);
  }

  cursorY += 18;

  // Optional summary blocks (used by Reports PDF)
  if (Array.isArray(summarySections) && summarySections.length > 0) {
    const gap = 12;
    const cardCount = summarySections.length;
    const cardWidth =
      (pageWidth - marginX * 2 - gap * (cardCount - 1)) / cardCount;
    const cardHeight = 76;

    summarySections.forEach((section, index) => {
      const x = marginX + index * (cardWidth + gap);
      doc.setFillColor(243, 242, 233);
      doc.setDrawColor(222, 222, 211);
      doc.roundedRect(x, cursorY, cardWidth, cardHeight, 6, 6, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(14, 19, 15);
      doc.text(String(section.title || ""), x + 10, cursorY + 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(102, 107, 99);
      if (section.range) {
        doc.text(String(section.range), x + 10, cursorY + 30);
      }

      doc.setFontSize(9);
      doc.setTextColor(14, 19, 15);
      doc.text(
        `High: ${section.highest ?? "—"}   Low: ${section.lowest ?? "—"}`,
        x + 10,
        cursorY + 48
      );
      doc.text(
        `Avg: ${section.average ?? "—"}   Count: ${section.count ?? 0}`,
        x + 10,
        cursorY + 62
      );
    });

    cursorY += cardHeight + 20;
  }

  // Table headers & rows
  const head = [columns.map((col) => String(col.header || col.label || col.key))];
  const body = data.map((row) =>
    columns.map((col) => {
      const raw =
        typeof col.accessor === "function" ? col.accessor(row) : row?.[col.key];
      return raw === null || raw === undefined ? "" : String(raw);
    })
  );

  if (body.length === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10.5);
    doc.setTextColor(102, 107, 99);
    doc.text("No records available for the selected criteria.", marginX, cursorY + 16);
  } else {
    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 48 },
      head,
      body,
      theme: "grid",
      showHead: "everyPage",
      styles: {
        font: "helvetica",
        fontSize: 9.5,
        cellPadding: 8,
        textColor: [14, 19, 15],
        lineColor: [222, 222, 211],
        lineWidth: 0.6,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: [14, 19, 15],
        textColor: [231, 254, 85],
        fontStyle: "bold",
        fontSize: 9.5,
      },
      alternateRowStyles: {
        fillColor: [248, 247, 242],
      },
    });
  }

  // Page numbers across every page
  const totalPages = doc.getNumberOfPages();
  for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
    doc.setPage(pageNumber);
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setDrawColor(222, 222, 211);
    doc.setLineWidth(0.6);
    doc.line(marginX, pageHeight - 34, pageWidth - marginX, pageHeight - 34);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(102, 107, 99);
    doc.text("Sweety · Blood Glucose Tracker", marginX, pageHeight - 20);
    doc.text(
      `Page ${pageNumber} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 20,
      { align: "right" }
    );
  }

  const fullFilename = formatExportFilename(filename, "pdf");
  const blob = doc.output("blob");

  if (!(blob instanceof Blob) || blob.size === 0) {
    throw new Error("Unable to generate PDF document.");
  }

  if (autoDownload) {
    triggerBlobDownload(blob, fullFilename);
  }

  return {
    ok: true,
    format: "pdf",
    filename: fullFilename,
    rowCount: data.length,
    blob,
    sizeBytes: blob.size,
    mimeType: blob.type || "application/pdf",
  };
}
