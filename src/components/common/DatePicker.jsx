import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatDate, todayISO } from "../../utils/dateUtils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toISO(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function buildCalendarDays(year, monthIndex) {
  const firstDay = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const prevMonthDays = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();

  const cells = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const prevDate = new Date(Date.UTC(year, monthIndex - 1, day));
    cells.push({
      iso: toISO(prevDate.getUTCFullYear(), prevDate.getUTCMonth(), day),
      day,
      outside: true,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ iso: toISO(year, monthIndex, day), day, outside: false });
  }

  const remainder = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);
  for (let day = 1; day <= remainder; day++) {
    const nextDate = new Date(Date.UTC(year, monthIndex + 1, day));
    cells.push({
      iso: toISO(nextDate.getUTCFullYear(), nextDate.getUTCMonth(), day),
      day,
      outside: true,
    });
  }

  return cells;
}

const DatePicker = ({
  id,
  name,
  value = "",
  onChange,
  onBlur,
  placeholder = "Select date",
  min,
  max,
  disabled = false,
  disabledDates = [],
  clearable = true,
  error = false,
  className = "",
}) => {
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  const today = todayISO();
  const initialBase = value || max || today;
  const [initY, initM] = initialBase.slice(0, 7).split("-").map(Number);

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initY || new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState((initM || 1) - 1);
  const [popoverStyle, setPopoverStyle] = useState({});

  const disabledSet = useMemo(() => new Set(disabledDates), [disabledDates]);

  useEffect(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m] = value.split("-").map(Number);
      setViewYear(y);
      setViewMonth(m - 1);
    }
  }, [value]);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverWidth = Math.min(292, window.innerWidth - 24);
    const estHeight = 335;
    const pad = 12;
    const gap = 6;
    const spaceBelow = window.innerHeight - rect.bottom - pad;
    const spaceAbove = rect.top - pad;
    const openUp = spaceBelow < estHeight && spaceAbove > spaceBelow;

    const maxLeft = window.innerWidth - popoverWidth - pad;
    const left = Math.max(pad, Math.min(rect.left, maxLeft));

    setPopoverStyle({
      position: "fixed",
      left: `${left}px`,
      width: `${popoverWidth}px`,
      top: openUp ? "auto" : `${Math.min(rect.bottom + gap, window.innerHeight - estHeight - pad)}px`,
      bottom: openUp ? `${Math.max(pad, window.innerHeight - rect.top + gap)}px` : "auto",
      right: "auto",
      zIndex: 230,
    });
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
  }, [isOpen, viewMonth, viewYear]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutside = (event) => {
      if (
        wrapperRef.current?.contains(event.target) ||
        popoverRef.current?.contains(event.target)
      ) {
        return;
      }
      setIsOpen(false);
      if (onBlur) onBlur();
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setIsOpen(false);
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
  }, [isOpen, onBlur]);

  const cells = useMemo(
    () => buildCalendarDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const years = useMemo(() => {
    const current = new Date().getFullYear();
    const list = [];
    for (let y = current - 10; y <= current + 2; y++) list.push(y);
    if (!list.includes(viewYear)) list.push(viewYear);
    return list.sort((a, b) => a - b);
  }, [viewYear]);

  const isDateDisabled = (iso) => {
    if (min && iso < min) return true;
    if (max && iso > max) return true;
    return disabledSet.has(iso);
  };

  const shiftMonth = (delta) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  };

  const pickDate = (iso) => {
    if (isDateDisabled(iso)) return;
    if (onChange) onChange(iso);
    setIsOpen(false);
    if (onBlur) onBlur();
    triggerRef.current?.focus();
  };

  return (
    <div className={`dp-wrap ${className}`.trim()} ref={wrapperRef}>
      <button
        ref={triggerRef}
        id={id || name}
        name={name}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-invalid={error}
        className={`dp-trigger ${error ? "has-error" : ""} ${
          isOpen ? "focused" : ""
        }`.trim()}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
      >
        <CalendarDays size={16} strokeWidth={1.9} className="dp-icon" aria-hidden="true" />
        <span className={`dp-value ${!value ? "placeholder" : ""}`.trim()}>
          {value ? formatDate(value) : placeholder}
        </span>
        {clearable && value && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            className="cselect-clear"
            aria-label="Clear date"
            onClick={(event) => {
              event.stopPropagation();
              if (onChange) onChange("");
            }}
          >
            <X size={14} strokeWidth={2} />
          </span>
        )}
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            data-portal-popover="true"
            className="dp-popover"
            style={popoverStyle}
            role="dialog"
            aria-label="Choose date"
          >
            <div className="dp-header">
              <button
                type="button"
                className="dp-nav-btn"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={16} strokeWidth={2} />
              </button>

              <div className="dp-ym-selects">
                <select
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  aria-label="Select month"
                >
                  {MONTHS.map((label, idx) => (
                    <option key={label} value={idx}>
                      {label}
                    </option>
                  ))}
                </select>
                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  aria-label="Select year"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="dp-nav-btn"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={16} strokeWidth={2} />
              </button>
            </div>

            <div className="dp-weekdays">
              {WEEKDAYS.map((wd) => (
                <span key={wd}>{wd}</span>
              ))}
            </div>

            <div className="dp-grid" key={`${viewYear}-${viewMonth}`}>
              {cells.map((cell) => {
                const disabledDay = isDateDisabled(cell.iso);
                const isSelected = cell.iso === value;
                const isToday = cell.iso === today;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={disabledDay}
                    aria-label={formatDate(cell.iso)}
                    aria-pressed={isSelected}
                    className={[
                      "dp-day",
                      cell.outside ? "outside" : "",
                      isToday ? "today" : "",
                      isSelected ? "selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => pickDate(cell.iso)}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            <div className="dp-footer">
              <button
                type="button"
                className="dp-foot-btn"
                disabled={isDateDisabled(today)}
                onClick={() => pickDate(today)}
              >
                Today
              </button>
              {clearable && (
                <button
                  type="button"
                  className="dp-foot-btn muted"
                  onClick={() => {
                    if (onChange) onChange("");
                    setIsOpen(false);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default DatePicker;
