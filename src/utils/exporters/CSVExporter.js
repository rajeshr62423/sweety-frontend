/**
 * Reusable RFC 4180 CSV exporter with UTF-8 BOM and formula-injection protection.
 */

const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export function escapeCsvCell(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return "";
  }

  let str = String(rawValue);

  // Guard against spreadsheet formula injection on string cells
  if (typeof rawValue === "string" && FORMULA_PREFIX_REGEX.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

export function formatExportFilename(baseName = "export", extension = "csv") {
  const safeBase = String(baseName)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "_")
    .replace(/^_+|_+$/g, "") || "export";
  const dateStamp = new Date().toISOString().slice(0, 10);
  const ext = String(extension).replace(/^\./, "");
  return `${safeBase}_${dateStamp}.${ext}`;
}

export function buildCsvString(data = [], columns = []) {
  const headerLine = columns
    .map((col) => escapeCsvCell(col.header || col.label || col.key))
    .join(",");

  const rowLines = data.map((row) =>
    columns
      .map((col) => {
        const value =
          typeof col.accessor === "function"
            ? col.accessor(row)
            : row?.[col.key];
        return escapeCsvCell(value);
      })
      .join(",")
  );

  return [headerLine, ...rowLines].join("\r\n");
}

export function exportToCSV({ data = [], columns = [], filename = "export" }) {
  if (!Array.isArray(columns) || columns.length === 0) {
    throw new Error("No columns configured for CSV export.");
  }

  const csvContent = buildCsvString(data, columns);
  const fullFilename = formatExportFilename(filename, "csv");

  // Prepend UTF-8 BOM so Excel/Sheets preserve accented/special characters
  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fullFilename);
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { ok: true, filename: fullFilename, rowCount: data.length };
}
