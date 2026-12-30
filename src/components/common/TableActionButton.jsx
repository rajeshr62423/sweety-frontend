import React from "react";

const TableActionButton = ({
  icon,
  label,
  variant = "default",
  onClick,
  disabled = false,
}) => {
  return (
    <button
      type="button"
      className={`table-action-btn ${variant}`.trim()}
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {icon}
    </button>
  );
};

export default TableActionButton;
