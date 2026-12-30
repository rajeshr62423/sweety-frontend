import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Ellipsis } from "lucide-react";

const TableActionMenu = ({ actions = [], label = "More actions" }) => {
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState("bottom");

  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    setPlacement(spaceBelow < 180 && rect.top > spaceBelow ? "top" : "bottom");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  return (
    <div className="table-menu-wrap" ref={wrapperRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`table-action-btn ${isOpen ? "open" : ""}`.trim()}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={label}
        title={label}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Ellipsis size={16} strokeWidth={2} />
      </button>

      {isOpen && (
        <div
          className={`table-menu-popover placement-${placement}`.trim()}
          role="menu"
          aria-label={label}
        >
          {actions.map((action, idx) => {
            if (action.separator) {
              return <div key={`sep-${idx}`} className="table-menu-sep" role="separator" />;
            }

            return (
              <button
                key={action.label}
                type="button"
                role="menuitem"
                disabled={action.disabled}
                className={`table-menu-item ${
                  action.variant === "danger" ? "danger" : ""
                }`.trim()}
                onClick={() => {
                  setIsOpen(false);
                  if (action.onClick) action.onClick();
                }}
              >
                {action.icon && <span className="table-menu-icon">{action.icon}</span>}
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TableActionMenu;
