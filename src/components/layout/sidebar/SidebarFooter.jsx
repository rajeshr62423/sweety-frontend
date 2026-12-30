import React from "react";
import SidebarCollapseButton from "./SidebarCollapseButton";
import SidebarTooltip from "./SidebarTooltip";

const SidebarFooter = ({
  user,
  collapsed = false,
  isMobileDrawer = false,
  onOpenProfile,
  onToggleCollapse,
}) => {
  const displayName = user?.name || user?.email || "User";
  const email = user?.email || "";
  const initial = (displayName[0] || "U").toUpperCase();

  return (
    <div className="sb-footer">
      <SidebarTooltip label={displayName} disabled={!collapsed}>
        <button
          type="button"
          className="sb-user-card"
          onClick={onOpenProfile}
          aria-label={`Open profile for ${displayName}`}
        >
          <span className="sb-user-avatar" aria-hidden="true">
            {initial}
          </span>
          <span className="sb-user-meta">
            <span className="sb-user-name">{displayName}</span>
            {email && <span className="sb-user-email">{email}</span>}
          </span>
        </button>
      </SidebarTooltip>

      {!isMobileDrawer && (
        <SidebarCollapseButton
          collapsed={collapsed}
          onClick={onToggleCollapse}
          showLabel={!collapsed}
          className="sb-footer-toggle"
        />
      )}
    </div>
  );
};

export default SidebarFooter;
