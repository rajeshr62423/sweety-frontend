import React, { useEffect, useRef } from "react";
import { CornerDownLeft } from "lucide-react";
import SidebarIcon from "../../sidebar/SidebarIcon";
import { highlightText } from "./quickSearchUtils";

const QuickSearchResultItem = ({
  item,
  query,
  isActive = false,
  onSelect,
  onMouseEnter,
}) => {
  const itemRef = useRef(null);

  useEffect(() => {
    if (isActive && itemRef.current) {
      itemRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [isActive]);

  return (
    <button
      ref={itemRef}
      type="button"
      role="option"
      aria-selected={isActive}
      className={`qs-item ${isActive ? "active" : ""}`.trim()}
      onMouseEnter={onMouseEnter}
      onClick={() => onSelect(item)}
    >
      <span className="qs-item-icon" aria-hidden="true">
        <SidebarIcon name={item.icon || "activity"} size={17} strokeWidth={1.9} />
      </span>

      <span className="qs-item-body">
        <span className="qs-item-title">{highlightText(item.title, query)}</span>
        {item.description && (
          <span className="qs-item-desc">
            {highlightText(item.description, query)}
          </span>
        )}
      </span>

      <span className="qs-item-trailing">
        {item.category && <span className="qs-item-badge">{item.category}</span>}
        {isActive && (
          <CornerDownLeft
            size={14}
            strokeWidth={2}
            className="qs-item-enter"
            aria-hidden="true"
          />
        )}
      </span>
    </button>
  );
};

export default QuickSearchResultItem;
