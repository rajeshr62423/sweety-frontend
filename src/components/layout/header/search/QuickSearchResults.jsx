import React from "react";
import { Loader2, SearchX } from "lucide-react";
import QuickSearchResultItem from "./QuickSearchResultItem";

const QuickSearchResults = ({
  groups = [],
  flatItems = [],
  query = "",
  activeIndex = 0,
  loadingRemote = false,
  onHoverIndex,
  onSelect,
}) => {
  const hasQuery = String(query || "").trim().length > 0;

  if (flatItems.length === 0 && !loadingRemote) {
    return (
      <div className="qs-empty" role="status">
        <span className="qs-empty-icon" aria-hidden="true">
          <SearchX size={22} strokeWidth={1.8} />
        </span>
        <div className="qs-empty-title">
          {hasQuery ? `No results for "${query.trim()}"` : "No items available"}
        </div>
        <div className="qs-empty-sub">
          {hasQuery
            ? "Try searching for readings, reports, dates, slots, or settings."
            : "Start typing to search pages, readings, reports, and settings."}
        </div>
      </div>
    );
  }

  let runningIndex = 0;

  return (
    <div className="qs-results" role="listbox" aria-label="Quick search results">
      {groups.map((group) => (
        <div key={group.category} className="qs-group">
          <div className="qs-group-label">{group.category}</div>
          <div className="qs-group-list">
            {group.items.map((item) => {
              const itemIndex = runningIndex++;
              return (
                <QuickSearchResultItem
                  key={item.id}
                  item={item}
                  query={query}
                  isActive={itemIndex === activeIndex}
                  onMouseEnter={() => onHoverIndex(itemIndex)}
                  onSelect={onSelect}
                />
              );
            })}
          </div>
        </div>
      ))}

      {loadingRemote && (
        <div className="qs-loading-row" role="status">
          <Loader2 size={14} strokeWidth={2} className="spin-icon" aria-hidden="true" />
          <span>Searching your readings...</span>
        </div>
      )}
    </div>
  );
};

export default QuickSearchResults;
