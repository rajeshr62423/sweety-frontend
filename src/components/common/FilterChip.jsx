import React from "react";
import { X } from "lucide-react";

const FilterChip = ({ label, active = false, onClick, onRemove }) => {
  if (onRemove) {
    return (
      <span className="filter-chip removable">
        <span>{label}</span>
        <button
          type="button"
          className="filter-chip-remove"
          onClick={onRemove}
          aria-label={`Remove filter ${label}`}
        >
          <X size={12} strokeWidth={2.4} />
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      className={`filter-chip ${active ? "active" : ""}`.trim()}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );
};

export default FilterChip;
