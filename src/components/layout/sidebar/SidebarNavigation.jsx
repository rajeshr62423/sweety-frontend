import React from "react";
import { useLocation } from "react-router-dom";
import { isNavItemActive, isParentGroupActive } from "./navigationConfig";
import SidebarDropdown from "./SidebarDropdown";
import SidebarMenuItem from "./SidebarMenuItem";

const SidebarNavigation = ({
  groups,
  collapsed = false,
  expandedGroups = {},
  openPopoverId = null,
  onToggleExpand,
  onTogglePopover,
  onClosePopover,
  onAction,
  onNavigate,
}) => {
  const location = useLocation();

  return (
    <nav className="sb-nav" aria-label="Main navigation">
      {groups.map((group) => (
        <div key={group.id} className="sb-group">
          <div className="sb-group-label">{group.label}</div>
          <div className="sb-group-items">
            {group.items.map((item) => {
              if (item.children && item.children.length > 0) {
                return (
                  <SidebarDropdown
                    key={item.id}
                    item={item}
                    collapsed={collapsed}
                    isExpanded={Boolean(expandedGroups[item.id])}
                    isParentActive={isParentGroupActive(item, location)}
                    isPopoverOpen={openPopoverId === item.id}
                    onToggleExpand={onToggleExpand}
                    onTogglePopover={onTogglePopover}
                    onClosePopover={onClosePopover}
                    onAction={onAction}
                    onNavigate={onNavigate}
                  />
                );
              }

              return (
                <SidebarMenuItem
                  key={item.id}
                  item={item}
                  active={isNavItemActive(item, location)}
                  collapsed={collapsed}
                  onAction={onAction}
                  onNavigate={onNavigate}
                />
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
};

export default SidebarNavigation;
