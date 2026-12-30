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
      size="sm"
      title="Delete reading?"
      description="This action cannot be undone."
      onClose={onCancel}
      closeDisabled={loading}
      titleId="delete-reading-title"
      footer={
        <>
          <Button variant="outlined" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </>
      }
    >
      {errorMessage && (
        <div className="notice errorbox" role="alert">
          {errorMessage}
        </div>
      )}

      <p className="muted" style={{ margin: "0 0 8px" }}>
        This reading will be permanently removed from your account.
      </p>

      {reading && (
        <div className="delete-preview-card">
          <strong>{formatDate(reading.date)}</strong>
          <span>·</span>
          <span>{formatSlotLabel(reading.slot)}</span>
          <span>·</span>
          <strong>{reading.value} mg/dl</strong>
        </div>
      )}
    </Modal>
  );
};

export default DeleteReadingModal;
