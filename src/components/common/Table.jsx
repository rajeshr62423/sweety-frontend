import React from "react";

const Table = ({ columns, data, rowKey, compact = false, emptyContent = null }) => {
  if (!data || data.length === 0) {
    return emptyContent;
  }

  return (
    <div className="table-wrap">
      <table className={`table ${compact ? "compact" : ""}`.trim()}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.headerStyle}>
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => {
            const key =
              typeof rowKey === "function"
                ? rowKey(row, rowIndex)
                : row[rowKey] ?? row.id ?? rowIndex;

            return (
              <tr key={key}>
                {columns.map((col) => (
                  <td key={col.key} className={col.cellClassName || ""}>
                    {typeof col.render === "function"
                      ? col.render(row, rowIndex)
                      : row[col.dataIndex ?? col.key]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
