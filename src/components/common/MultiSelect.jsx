import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";

const MultiSelect = ({
  id,
  values = [],
  onChange,
  options = [],
  placeholder = "Select options",
  searchable = true,
  disabled = false,
  className = "",
}) => {
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [panelStyle, setPanelStyle] = useState({});

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) =>
      String(opt.label).toLowerCase().includes(q)
    );
  }, [options, searchQuery]);

  const selectedSet = useMemo(() => new Set(values), [values]);
  const selectedOptions = useMemo(
    () => options.filter((opt) => selectedSet.has(opt.value)),
    [options, selectedSet]
  );

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const pad = 12;
    const gap = 6;
    const spaceBelow = window.innerHeight - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    const openUp = spaceBelow < 240 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(280, openUp ? spaceAbove - gap : spaceBelow - gap));
    const width = Math.max(rect.width, 200);
    const left = Math.max(pad, Math.min(rect.left, window.innerWidth - width - pad));

    setPanelStyle({
      position: "fixed",
      left: `${left}px`,
      width: `${width}px`,
      maxHeight: `${maxHeight}px`,
      top: openUp ? "auto" : `${rect.bottom + gap}px`,
      bottom: openUp ? `${window.innerHeight - rect.top + gap}px` : "auto",
      right: "auto",
      zIndex: 220,
    });
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen, filteredOptions.length]);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (searchable) setTimeout(() => searchRef.current?.focus(), 10);

    const handleOutside = (event) => {
      if (
        wrapperRef.current?.contains(event.target) ||
        panelRef.current?.contains(event.target)
      ) {
        return;
      }
      setIsOpen(false);
      setSearchQuery("");
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setIsOpen(false);
        setSearchQuery("");
        triggerRef.current?.focus();
      }
    };
    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc, true);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc, true);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, searchable]);

  const toggleValue = (val) => {
    if (selectedSet.has(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  };

  return (
    <div className={`cselect ${isOpen ? "open" : ""} ${className}`.trim()} ref={wrapperRef}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`cselect-trigger mselect-trigger ${isOpen ? "focused" : ""}`.trim()}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
      >
        <span className="mselect-values">
          {selectedOptions.length === 0 ? (
            <span className="placeholder">{placeholder}</span>
          ) : (
            selectedOptions.map((opt) => (
              <span key={opt.value} className="mselect-tag">
                <span>{opt.label}</span>
                <span
                  role="button"
                  tabIndex={-1}
                  className="mselect-tag-remove"
                  aria-label={`Remove ${opt.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleValue(opt.value);
                  }}
                >
                  <X size={11} strokeWidth={2.5} />
                </span>
              </span>
            ))
          )}
        </span>

        <span className="cselect-actions">
          {selectedOptions.length > 0 && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              className="cselect-clear"
              aria-label="Clear all selected"
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
            >
              <X size={14} strokeWidth={2} />
            </span>
          )}
          <ChevronDown
            size={16}
            strokeWidth={2}
            className={`cselect-chevron ${isOpen ? "rotated" : ""}`.trim()}
            aria-hidden="true"
          />
        </span>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={panelRef}
            data-portal-popover="true"
            className="cselect-panel"
            style={panelStyle}
            role="listbox"
            aria-multiselectable="true"
          >
            {searchable && (
              <div className="cselect-search">
                <Search size={14} strokeWidth={2} aria-hidden="true" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search options"
                />
              </div>
            )}

            <div className="cselect-list">
              {filteredOptions.length === 0 ? (
                <div className="cselect-empty">No matching options</div>
              ) : (
                filteredOptions.map((opt) => {
                  const checked = selectedSet.has(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={checked}
                      disabled={opt.disabled}
                      className={`cselect-option ${checked ? "selected" : ""}`.trim()}
                      onClick={() => toggleValue(opt.value)}
                    >
                      <span className="cselect-option-main">
                        <span className={`mselect-checkbox ${checked ? "checked" : ""}`.trim()}>
                          {checked && <Check size={12} strokeWidth={2.8} />}
                        </span>
                        <span>{opt.label}</span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default MultiSelect;
