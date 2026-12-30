import React from "react";

const SidebarTooltip = ({ label, disabled = false, children }) => {
  if (disabled || !label) {
    return children;
  }

  return (
    <div className="sb-tooltip-wrap">
      {children}
      <span className="sb-tooltip" role="tooltip">
        {label}
      </span>
    </div>
  );
};

export default SidebarTooltip;
