import React from "react";

const ModalContent = ({ children, className = "" }) => {
  return (
    <div className={`modal-content ${className}`.trim()}>
      {children}
    </div>
  );
};

export default ModalContent;
