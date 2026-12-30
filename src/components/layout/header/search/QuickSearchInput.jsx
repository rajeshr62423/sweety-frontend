import React from "react";
import { Search, X } from "lucide-react";

const QuickSearchInput = ({
  inputRef,
  value,
  onChange,
  onKeyDown,
  onClear,
  onClose,
}) => {
  return (
    <div className="qs-input-row">
      <Search size={18} strokeWidth={2} className="qs-input-icon" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Search pages, readings, reports, settings..."
        aria-label="Global application search"
        autoComplete="off"
        spellCheck="false"
      />
      {value && (
        <button
          type="button"
          className="qs-icon-btn"
          onClick={onClear}
          aria-label="Clear search query"
          title="Clear"
        >
          <X size={15} strokeWidth={2} />
        </button>
      )}
      <button
        type="button"
        className="qs-close-btn"
        onClick={onClose}
        aria-label="Close quick search"
        title="Close (Esc)"
      >
        <X size={16} strokeWidth={2} />
      </button>
    </div>
  );
};

export default QuickSearchInput;
