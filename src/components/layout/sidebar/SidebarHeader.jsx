import React from "react";
import { Link } from "react-router-dom";
import SweetyLogo from "../../common/SweetyLogo";
import SidebarCollapseButton from "./SidebarCollapseButton";
import SidebarIcon from "./SidebarIcon";

const SidebarHeader = ({
  collapsed = false,
  isMobileDrawer = false,
  onToggleCollapse,
  onCloseMobile,
}) => {
  return (
    <div className="sb-header">
      <Link
        to="/readings"
        className="sb-brand"
        onClick={isMobileDrawer ? onCloseMobile : undefined}
        aria-label="Sweety home"
      >
        <SweetyLogo size={32} />
        <span className="sb-brand-text">Sweety</span>
      </Link>

      {isMobileDrawer ? (
        <button
          type="button"
          className="sb-icon-btn"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          title="Close menu"
        >
          <SidebarIcon name="x" size={18} />
        </button>
      ) : (
        <SidebarCollapseButton
          collapsed={collapsed}
          onClick={onToggleCollapse}
          className="sb-collapse-btn"
        />
      )}
    </div>
  );
};

export default SidebarHeader;
