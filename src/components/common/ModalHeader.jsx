import React from "react";
import { X } from "lucide-react";

const ModalHeader = ({
  title,
  description,
  onClose,
  titleId = "modal-title",
  descriptionId,
  disabled = false,
}) => {
  return (
    <div className="modal-header">
      <div className="modal-header-text">
        <h2 id={titleId}>{title}</h2>
        {description && (
          <p id={descriptionId} className="modal-description">
            {description}
          </p>
        )}
      </div>

      {onClose && (
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Close modal"
          title="Close (Esc)"
          disabled={disabled}
          onClick={onClose}
        >
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default ModalHeader;
