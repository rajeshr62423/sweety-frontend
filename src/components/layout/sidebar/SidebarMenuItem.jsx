import React from "react";
import { Link } from "react-router-dom";
import SidebarIcon from "./SidebarIcon";
import SidebarTooltip from "./SidebarTooltip";

const SidebarMenuItem = ({
  item,
  active = false,
  collapsed = false,
  nested = false,
  onAction,
  onNavigate,
}) => {
  const className = [
    "sb-item",
    nested ? "sb-item-nested" : "",
    active ? "active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {active && <span className="sb-active-bar" aria-hidden="true" />}
      <SidebarIcon name={item.icon} size={nested ? 16 : 18} />
      <span className="sb-label">{item.title}</span>
    </>
  );

  const element = item.action ? (
    <button
      type="button"
      className={className}
      aria-label={collapsed ? item.title : undefined}
      onClick={() => {
        if (onAction) onAction(item.action);
        if (onNavigate) onNavigate();
      }}
    >
      {content}
    </button>
  ) : (
    <Link
      to={item.path}
      className={className}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.title : undefined}
      onClick={() => {
        if (onNavigate) onNavigate();
      }}
    >
      {content}
    </Link>
  );

  if (nested || !collapsed) {
    return element;
  }

  return (
    <SidebarTooltip label={item.title} disabled={!collapsed}>
      {element}
    </SidebarTooltip>
  );
};

export default SidebarMenuItem;
