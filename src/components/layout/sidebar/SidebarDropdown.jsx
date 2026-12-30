import React, { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { isNavItemActive } from "./navigationConfig";
import SidebarIcon from "./SidebarIcon";
import SidebarMenuItem from "./SidebarMenuItem";
import SidebarPopover from "./SidebarPopover";
import SidebarTooltip from "./SidebarTooltip";

const SidebarDropdown = ({
  item,
  collapsed = false,
  isExpanded = false,
  isParentActive = false,
  isPopoverOpen = false,
  onToggleExpand,
  onTogglePopover,
  onClosePopover,
  onAction,
  onNavigate,
}) => {
  const location = useLocation();
  const triggerRef = useRef(null);

  const handleParentClick = () => {
    if (collapsed) {
      onTogglePopover(item.id);
    } else {
      onToggleExpand(item.id);
    }
  };

  const triggerButton = (
    <button
      ref={triggerRef}
      type="button"
      className={`sb-item sb-parent ${isParentActive ? "active-parent" : ""} ${
        isPopoverOpen ? "popover-open" : ""
      }`.trim()}
      aria-expanded={collapsed ? isPopoverOpen : isExpanded}
      aria-haspopup={collapsed ? "menu" : undefined}
      aria-label={collapsed ? item.title : undefined}
      onClick={handleParentClick}
    >
      {isParentActive && <span className="sb-active-bar" aria-hidden="true" />}
      <SidebarIcon name={item.icon} size={18} />
      <span className="sb-label">{item.title}</span>
      {!collapsed && (
        <span
          className={`sb-chevron ${isExpanded ? "expanded" : ""}`.trim()}
          aria-hidden="true"
        >
          <SidebarIcon
            name={isExpanded ? "chevron-down" : "chevron-right"}
            size={16}
          />
        </span>
      )}
    </button>
  );

  return (
    <div className="sb-dropdown">
      {collapsed ? (
        <SidebarTooltip label={item.title} disabled={isPopoverOpen}>
          {triggerButton}
        </SidebarTooltip>
      ) : (
        triggerButton
      )}

      {/* Expanded accordion submenu (smooth CSS grid transition) */}
      {!collapsed && (
        <div
          className={`sb-submenu-collapse ${isExpanded ? "open" : ""}`.trim()}
          aria-hidden={!isExpanded}
        >
          <div className="sb-submenu-inner">
            {item.children.map((child) => (
              <SidebarMenuItem
                key={child.id}
                item={child}
                active={isNavItemActive(child, location)}
                nested
                onAction={onAction}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      )}

      {/* Collapsed floating popover submenu (viewport-clamped) */}
      {collapsed && (
        <SidebarPopover
          title={item.title}
          isOpen={isPopoverOpen}
          onClose={onClosePopover}
          anchorRef={triggerRef}
          ariaLabel={`${item.title} submenu`}
        >
          {item.children.map((child) => {
            const childActive = isNavItemActive(child, location);
            const itemClass = `sb-popover-item ${
              childActive ? "active" : ""
            }`.trim();

            if (child.action) {
              return (
                <button
                  key={child.id}
                  type="button"
                  role="menuitem"
                  className={itemClass}
                  onClick={() => {
                    if (onAction) onAction(child.action);
                    onClosePopover();
                    if (onNavigate) onNavigate();
                  }}
                >
                  <SidebarIcon name={child.icon} size={16} />
                  <span>{child.title}</span>
                </button>
              );
            }

            return (
              <Link
                key={child.id}
                to={child.path}
                role="menuitem"
                className={itemClass}
                aria-current={childActive ? "page" : undefined}
                onClick={() => {
                  onClosePopover();
                  if (onNavigate) onNavigate();
                }}
              >
                <SidebarIcon name={child.icon} size={16} />
                <span>{child.title}</span>
              </Link>
            );
          })}
        </SidebarPopover>
      )}
    </div>
  );
};

export default SidebarDropdown;
