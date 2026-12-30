import React, { useEffect, useMemo } from "react";
import { Search } from "lucide-react";
import QuickSearchDialog from "./QuickSearchDialog";
import { isMacPlatform } from "./quickSearchUtils";

const HeaderQuickSearch = ({ isOpen, onOpen, onClose, onOpenProfile }) => {
  const shortcutLabel = useMemo(
    () => (isMacPlatform() ? "⌘ + K" : "Ctrl + K"),
    []
  );

  // Global Ctrl + K / Cmd + K shortcut (never interferes with plain typing)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          onOpen();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onOpen, onClose]);

  return (
    <>
      <button
        type="button"
        className="hdr-qs-trigger"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`Search anything (${shortcutLabel})`}
        title={`Search anything (${shortcutLabel})`}
      >
        <Search size={15} strokeWidth={2} className="hdr-qs-icon" aria-hidden="true" />
        <span className="hdr-qs-placeholder">Search anything...</span>
        <kbd className="hdr-qs-kbd" aria-hidden="true">
          {shortcutLabel}
        </kbd>
      </button>

      <QuickSearchDialog
        isOpen={isOpen}
        onClose={onClose}
        onOpenProfile={onOpenProfile}
      />
    </>
  );
};

export default HeaderQuickSearch;
