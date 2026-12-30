import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Floating popover submenu for collapsed sidebar items.
 * Clamps vertical position inside the viewport so it never clips off-screen.
 */
const SidebarPopover = ({
  title,
  isOpen,
  onClose,
  anchorRef,
  children,
  ariaLabel,
}) => {
  const popoverRef = useRef(null);
  const [verticalOffset, setVerticalOffset] = useState(0);

  useLayoutEffect(() => {
    if (!isOpen || !popoverRef.current || !anchorRef?.current) {
      setVerticalOffset(0);
      return;
    }

    const popoverRect = popoverRef.current.getBoundingClientRect();
    const anchorRect = anchorRef.current.getBoundingClientRect();
    const viewportPadding = 12;
    const overflowBottom =
      anchorRect.top + popoverRect.height + viewportPadding - window.innerHeight;

    if (overflowBottom > 0) {
      setVerticalOffset(-Math.min(overflowBottom, anchorRect.top - viewportPadding));
    } else {
      setVerticalOffset(0);
    }
  }, [isOpen, anchorRef]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsideClick = (event) => {
      const clickedPopover = popoverRef.current?.contains(event.target);
      const clickedAnchor = anchorRef?.current?.contains(event.target);
      if (!clickedPopover && !clickedAnchor) {
        onClose();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, anchorRef]);

  if (!isOpen) return null;

  return (
    <div
      ref={popoverRef}
      className="sb-popover"
      role="menu"
      aria-label={ariaLabel || `${title} submenu`}
      style={verticalOffset ? { top: `${verticalOffset}px` } : undefined}
    >
      {title && <div className="sb-popover-title">{title}</div>}
      <div className="sb-popover-list">{children}</div>
    </div>
  );
};

export default SidebarPopover;
