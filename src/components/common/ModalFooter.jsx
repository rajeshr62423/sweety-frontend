import React from "react";

const ModalFooter = ({ children, align = "end", className = "" }) => {
  const alignClass =
    align === "between" ? "modal-footer-between" : "modal-footer-end";

  return (
    <div className={`modal-footer ${alignClass} ${className}`.trim()}>
      {children}
    </div>
  );
};

export default ModalFooter;
