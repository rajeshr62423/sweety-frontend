import React from "react";
import SidebarIcon from "./SidebarIcon";

const SidebarCollapseButton = ({
  collapsed = false,
  onClick,
  showLabel = false,
  className = "",
}) => {
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <button
      type="button"
      className={`sb-collapse-control ${className}`.trim()}
      onClick={onClick}
      aria-label={label}
      aria-expanded={!collapsed}
      title={label}
    >
      <SidebarIcon
        name={collapsed ? "panel-left-open" : "panel-left-close"}
        size={18}
      />
      {showLabel && <span className="sb-label">Collapse</span>}
    </button>
  );
};

export default SidebarCollapseButton;
