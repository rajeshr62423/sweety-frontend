import React from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Clock,
  List,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  Search,
  Settings,
  Sun,
  User,
  X,
} from "lucide-react";

const ICON_COMPONENTS = {
  activity: Activity,
  list: List,
  "calendar-days": CalendarDays,
  calendar: Calendar,
  "bar-chart": BarChart3,
  "pie-chart": PieChart,
  clock: Clock,
  settings: Settings,
  user: User,
  palette: Palette,
  "chevron-down": ChevronDown,
  "chevron-right": ChevronRight,
  "panel-left-close": PanelLeftClose,
  "panel-left-open": PanelLeftOpen,
  search: Search,
  menu: Menu,
  x: X,
  "log-out": LogOut,
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
};

const SidebarIcon = ({
  name,
  size = 18,
  strokeWidth = 1.9,
  className = "",
}) => {
  const IconComponent = ICON_COMPONENTS[name];
  if (!IconComponent) return null;

  return (
    <IconComponent
      size={size}
      strokeWidth={strokeWidth}
      className={`sb-icon ${className}`.trim()}
      aria-hidden="true"
    />
  );
};

export default SidebarIcon;
