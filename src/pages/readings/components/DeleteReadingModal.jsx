import React from "react";
import Button from "../../../components/common/Button";
import Modal from "../../../components/common/Modal";
import { formatSlotLabel } from "../../../utils/constants";
import { formatDate } from "../../../utils/dateUtils";

const DeleteReadingModal = ({
  isOpen,
  reading,
  loading,
  errorMessage,
  onCancel,
  onConfirm,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      title="Delete reading?"
      onClose={loading ? undefined : onCancel}
      closeOnBackdrop={!loading}
      titleId="delete-reading-title"
    >
      {errorMessage && (
        <div className="notice errorbox" role="alert">
          {errorMessage}
        </div>
      )}

      <p className="muted" style={{ margin: "0 0 6px" }}>
        This reading will be permanently removed from your account.
      </p>

      {reading && (
        <p style={{ margin: "10px 0 0", fontSize: "13px", color: "#344054" }}>
          <strong>{formatDate(reading.date)}</strong> ·{" "}
          {formatSlotLabel(reading.slot)} ·{" "}
          <strong>{reading.value} mg/dl</strong>
        </p>
      )}

      <div className="modal-actions">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {loading ? "Deleting..." : "Delete"}
        </Button>
      </div>
    </Modal>
  );
};

export default DeleteReadingModal;
