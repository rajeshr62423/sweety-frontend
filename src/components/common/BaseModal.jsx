import React, { useEffect, useRef } from "react";

const SIZE_CLASSES = {
  sm: "modal-sm",
  md: "modal-md",
  lg: "modal-lg",
  full: "modal-full",
};

const BaseModal = ({
  isOpen,
  onClose,
  size = "md",
  closeOnBackdrop = true,
  closeOnEscape = true,
  titleId = "modal-title",
  descriptionId,
  children,
  className = "",
}) => {
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      modalRef.current?.focus();
    }, 10);

    const handleKeyDown = (event) => {
      if (
        closeOnEscape &&
        event.key === "Escape" &&
        typeof onClose === "function"
      ) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose, closeOnEscape]);

  if (!isOpen) return null;

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const handleBackdropMouseDown = (event) => {
    if (closeOnBackdrop && event.target === event.currentTarget && onClose) {
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className={`modal-shell ${sizeClass} ${className}`.trim()}
      >
        {children}
      </div>
    </div>
  );
};

export default BaseModal;
