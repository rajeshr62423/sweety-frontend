import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { createPortal } from "react-dom";
import Button from "./Button";

const EXIT_DURATION_MS = 260;

/**
 * Responsive FilterPanel:
 * - Desktop (> 768px): Right-to-left (RTL) slide-in drawer with backdrop overlay.
 * - Mobile (<= 768px): Slide-up bottom sheet with rounded top corners & drag handle.
 * Preserves all existing props, draft state, and portaled DatePicker/Select behavior.
 */
const FilterPanel = ({
  title = "Filters",
  description = "Refine your results",
  activeCount = 0,
  onOpen,
  onApply,
  onReset,
  children,
}) => {
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const closeTimerRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const openPanel = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (onOpen) onOpen();
    setIsMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true);
      });
    });
  }, [onOpen]);

  const closePanel = useCallback(() => {
    setIsVisible(false);
    const prefersReduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const delay = prefersReduced ? 0 : EXIT_DURATION_MS;
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsMounted(false);
      closeTimerRef.current = null;
      triggerRef.current?.focus();
    }, delay);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Lock background scroll, handle Escape (bubble phase so inner portaled popovers close first),
  // and move focus into the dialog cleanly.
  useEffect(() => {
    if (!isMounted) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      panelRef.current?.focus();
    }, 30);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closePanel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMounted, closePanel]);

  const handleToggle = () => {
    if (isMounted && isVisible) {
      closePanel();
    } else {
      openPanel();
    }
  };

  const handleApply = () => {
    if (onApply) onApply();
    closePanel();
  };

  const handleReset = () => {
    if (onReset) onReset();
    closePanel();
  };

  const handleBackdropMouseDown = (event) => {
    // Only close when clicking the backdrop itself (never inside panel or portaled dropdowns)
    if (event.target !== event.currentTarget) return;
    if (event.target.closest?.('[data-portal-popover="true"]')) return;
    closePanel();
  };

  return (
    <div className="filter-panel-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`filter-trigger ${activeCount > 0 ? "has-active" : ""} ${
          isVisible ? "open" : ""
        }`.trim()}
        aria-expanded={isMounted && isVisible}
        aria-haspopup="dialog"
        aria-controls={isMounted ? titleId : undefined}
        onClick={handleToggle}
      >
        <SlidersHorizontal size={16} strokeWidth={2} aria-hidden="true" />
        <span>Filters</span>
        {activeCount > 0 && (
          <span
            className="filter-badge"
            aria-label={`${activeCount} active filters`}
          >
            {activeCount}
          </span>
        )}
      </button>

      {isMounted &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`filter-overlay ${isVisible ? "open" : ""}`.trim()}
            onMouseDown={handleBackdropMouseDown}
          >
            <aside
              ref={panelRef}
              tabIndex={-1}
              className={`filter-drawer ${isVisible ? "open" : ""}`.trim()}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descId : undefined}
            >
              {/* Mobile draggable-style sheet handle */}
              <div className="filter-sheet-handle" aria-hidden="true">
                <span />
              </div>

              <div className="filter-drawer-header">
                <div>
                  <h3 id={titleId}>{title}</h3>
                  {description && <p id={descId}>{description}</p>}
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={closePanel}
                  aria-label="Close filters"
                >
                  <X size={17} strokeWidth={2} />
                </button>
              </div>

              <div className="filter-drawer-content">{children}</div>

              <div className="filter-drawer-footer">
                <Button variant="outlined" onClick={handleReset}>
                  Reset
                </Button>
                <Button variant="primary" onClick={handleApply}>
                  Apply Filters
                </Button>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </div>
  );
};

export default FilterPanel;
