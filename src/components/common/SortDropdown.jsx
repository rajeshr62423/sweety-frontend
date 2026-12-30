import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check } from "lucide-react";

const SortDropdown = ({
  options = [],
  sort = "date",
  order = "DESC",
  onChange,
}) => {
  const wrapperRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const currentOpt =
    options.find((opt) => opt.sort === sort && opt.order === order) ||
    options[0];

  return (
    <div className="sort-wrap" ref={wrapperRef}>
      <button
        type="button"
        className={`sort-trigger ${isOpen ? "open" : ""}`.trim()}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <ArrowUpDown size={16} strokeWidth={2} aria-hidden="true" />
        <span className="sort-trigger-label">
          {currentOpt ? currentOpt.label : "Sort"}
        </span>
        {order === "ASC" ? (
          <ArrowUp size={14} strokeWidth={2.2} className="sort-dir-icon" />
        ) : (
          <ArrowDown size={14} strokeWidth={2.2} className="sort-dir-icon" />
        )}
      </button>

      {isOpen && (
        <div className="sort-popover" role="menu" aria-label="Sort options">
          <div className="sort-popover-title">Sort by</div>
          {options.map((opt) => {
            const isSelected = opt.sort === sort && opt.order === order;
            return (
              <button
                key={`${opt.sort}-${opt.order}`}
                type="button"
                role="menuitem"
                className={`sort-option ${isSelected ? "active" : ""}`.trim()}
                onClick={() => {
                  onChange({ sort: opt.sort, order: opt.order });
                  setIsOpen(false);
                }}
              >
                <span className="sort-option-main">
                  {opt.order === "ASC" ? (
                    <ArrowUp size={14} strokeWidth={2} />
                  ) : (
                    <ArrowDown size={14} strokeWidth={2} />
                  )}
                  <span>{opt.label}</span>
                </span>
                {isSelected && <Check size={15} strokeWidth={2.4} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SortDropdown;
