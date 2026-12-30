import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";

function normalizeOptions(options = []) {
  const flat = [];
  const groups = [];
  let hasGroups = false;

  options.forEach((opt) => {
    if (opt && Array.isArray(opt.options)) {
      hasGroups = true;
      const items = opt.options.map((child) =>
        typeof child === "object"
          ? { ...child, group: opt.label }
          : { value: child, label: String(child), group: opt.label }
      );
      groups.push({ label: opt.label, options: items });
      flat.push(...items);
    } else if (opt && typeof opt === "object") {
      flat.push(opt);
    } else {
      flat.push({ value: opt, label: String(opt) });
    }
  });

  if (!hasGroups) {
    return { grouped: false, groups: [{ label: null, options: flat }], flat };
  }

  return { grouped: true, groups, flat };
}

const CustomSelect = ({
  id,
  name,
  value = "",
  onChange,
  onBlur,
  options = [],
  placeholder = "Select an option",
  searchable = false,
  searchPlaceholder = "Search options...",
  clearable = false,
  disabled = false,
  error = false,
  ariaDescribedBy,
  renderOption,
  className = "",
}) => {
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [panelStyle, setPanelStyle] = useState({});

  const normalized = useMemo(() => normalizeOptions(options), [options]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return normalized.groups;

    return normalized.groups
      .map((grp) => ({
        label: grp.label,
        options: grp.options.filter((item) =>
          String(item.label).toLowerCase().includes(q)
        ),
      }))
      .filter((grp) => grp.options.length > 0);
  }, [normalized.groups, searchQuery]);

  const filteredFlat = useMemo(
    () => filteredGroups.flatMap((grp) => grp.options),
    [filteredGroups]
  );

  const selectedOption = useMemo(
    () => normalized.flat.find((opt) => String(opt.value) === String(value)) || null,
    [normalized.flat, value]
  );

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const gap = 6;
    const viewportPad = 12;
    const estimatedHeight = Math.min(280, Math.max(120, filteredFlat.length * 42 + (searchable ? 46 : 16)));
    const spaceBelow = window.innerHeight - rect.bottom - viewportPad;
    const spaceAbove = rect.top - viewportPad;
    const openUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(280, openUp ? spaceAbove - gap : spaceBelow - gap));

    const width = Math.max(rect.width, 180);
    const maxLeft = window.innerWidth - width - viewportPad;
    const left = Math.max(viewportPad, Math.min(rect.left, maxLeft));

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
  }, [isOpen, filteredFlat.length]);

  useEffect(() => {
    if (!isOpen) return undefined;

    if (searchable) {
      setTimeout(() => searchRef.current?.focus(), 10);
    }

    const handleOutside = (event) => {
      if (
        wrapperRef.current?.contains(event.target) ||
        panelRef.current?.contains(event.target)
      ) {
        return;
      }
      setIsOpen(false);
      setSearchQuery("");
      if (onBlur) onBlur();
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setIsOpen(false);
        setSearchQuery("");
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape, true);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape, true);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, searchable, onBlur]);

  useEffect(() => {
    if (!isOpen) return;
    const idx = filteredFlat.findIndex(
      (opt) => String(opt.value) === String(value)
    );
    setHighlightIndex(idx >= 0 ? idx : 0);
  }, [isOpen, searchQuery, filteredFlat, value]);

  const handleSelect = (opt) => {
    if (opt.disabled) return;
    if (onChange) onChange(opt.value, opt);
    setIsOpen(false);
    setSearchQuery("");
    if (onBlur) onBlur();
    triggerRef.current?.focus();
  };

  const handleClear = (event) => {
    event.stopPropagation();
    if (onChange) onChange("", null);
    if (onBlur) onBlur();
  };

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (!isOpen && ["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault();
      setIsOpen(true);
      return;
    }

    if (!isOpen) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredFlat.length > 0) {
        setHighlightIndex((prev) => (prev + 1) % filteredFlat.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredFlat.length > 0) {
        setHighlightIndex(
          (prev) => (prev - 1 + filteredFlat.length) % filteredFlat.length
        );
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filteredFlat[highlightIndex];
      if (target && !target.disabled) handleSelect(target);
    }
  };

  let runningIndex = 0;

  return (
    <div
      className={`cselect ${isOpen ? "open" : ""} ${className}`.trim()}
      ref={wrapperRef}
    >
      <button
        ref={triggerRef}
        id={id || name}
        name={name}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-invalid={error}
        aria-describedby={ariaDescribedBy}
        className={`cselect-trigger ${error ? "has-error" : ""} ${
          isOpen ? "focused" : ""
        }`.trim()}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
      >
        <span
          className={`cselect-value ${!selectedOption ? "placeholder" : ""}`.trim()}
        >
          {selectedOption ? (
            <span className="cselect-selected-content">
              {selectedOption.icon && (
                <span className="cselect-opt-icon" aria-hidden="true">
                  {selectedOption.icon}
                </span>
              )}
              <span>{selectedOption.label}</span>
            </span>
          ) : (
            placeholder
          )}
        </span>

        <span className="cselect-actions">
          {clearable && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              className="cselect-clear"
              aria-label="Clear selection"
              onClick={handleClear}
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
            aria-labelledby={id || name}
          >
            {searchable && (
              <div className="cselect-search">
                <Search size={14} strokeWidth={2} aria-hidden="true" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="cselect-clear"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear option search"
                  >
                    <X size={13} strokeWidth={2} />
                  </button>
                )}
              </div>
            )}

            <div className="cselect-list">
              {filteredFlat.length === 0 ? (
                <div className="cselect-empty">No options found</div>
              ) : (
                filteredGroups.map((group, gIdx) => (
                  <div key={group.label || gIdx} className="cselect-group">
                    {group.label && (
                      <div className="cselect-group-label">{group.label}</div>
                    )}
                    {group.options.map((opt) => {
                      const idx = runningIndex++;
                      const isSelected = String(opt.value) === String(value);
                      const isHighlighted = idx === highlightIndex;

                      return (
                        <button
                          key={String(opt.value)}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          disabled={opt.disabled}
                          className={`cselect-option ${
                            isSelected ? "selected" : ""
                          } ${isHighlighted ? "highlighted" : ""}`.trim()}
                          onMouseEnter={() => setHighlightIndex(idx)}
                          onClick={() => handleSelect(opt)}
                        >
                          <span className="cselect-option-main">
                            {renderOption ? (
                              renderOption(opt, isSelected)
                            ) : (
                              <>
                                {opt.icon && (
                                  <span
                                    className="cselect-opt-icon"
                                    aria-hidden="true"
                                  >
                                    {opt.icon}
                                  </span>
                                )}
                                <span>{opt.label}</span>
                              </>
                            )}
                          </span>
                          {isSelected && (
                            <Check
                              size={15}
                              strokeWidth={2.3}
                              className="cselect-check"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default CustomSelect;
