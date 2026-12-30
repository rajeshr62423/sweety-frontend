import React from "react";
import BaseModal from "./BaseModal";
import ModalContent from "./ModalContent";
import ModalFooter from "./ModalFooter";
import ModalHeader from "./ModalHeader";

/**
 * Convenience wrapper around BaseModal + ModalHeader + ModalContent + ModalFooter.
 * Existing usages keep working seamlessly; pass `footer` for fixed bottom actions.
 */
const Modal = ({
  isOpen,
  title,
  description,
  onClose,
  children,
  footer,
  footerAlign = "end",
  size = "md",
  closeOnBackdrop = true,
  closeDisabled = false,
  titleId = "modal-title",
}) => {
  const descriptionId = description ? `${titleId}-desc` : undefined;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={closeDisabled ? undefined : onClose}
      size={size}
      closeOnBackdrop={closeOnBackdrop && !closeDisabled}
      closeOnEscape={!closeDisabled}
      titleId={titleId}
      descriptionId={descriptionId}
    >
      <ModalHeader
        title={title}
        description={description}
        onClose={closeDisabled ? undefined : onClose}
        titleId={titleId}
        descriptionId={descriptionId}
        disabled={closeDisabled}
      />
      <ModalContent>{children}</ModalContent>
      {footer && <ModalFooter align={footerAlign}>{footer}</ModalFooter>}
    </BaseModal>
  );
};

export default Modal;
