import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, CornerDownLeft } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../../services/axios";
import { useTheme } from "../../../../theme/ThemeContext";
import { formatSlotLabel } from "../../../../utils/constants";
import { formatDate, normalizeDateString } from "../../../../utils/dateUtils";
import { navigationConfig } from "../../sidebar/navigationConfig";
import QuickSearchInput from "./QuickSearchInput";
import QuickSearchResults from "./QuickSearchResults";
import {
  buildSearchCatalog,
  filterCatalog,
  groupSearchResults,
  readRecentSearchIds,
  saveRecentSearchId,
} from "./quickSearchUtils";

const SLOT_ICON_MAP = {
  MORNING: "clock",
  AFTER_BREAKFAST: "activity",
  AFTER_LUNCH: "activity",
  AFTER_DINNER: "clock",
};

const QuickSearchDialog = ({ isOpen, onClose, onOpenProfile }) => {
  const navigate = useNavigate();
  const { cycleTheme } = useTheme();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState(() => readRecentSearchIds());
  const [readingMatches, setReadingMatches] = useState([]);
  const [loadingReadings, setLoadingReadings] = useState(false);

  const catalog = useMemo(
    () => buildSearchCatalog(navigationConfig),
    []
  );

  // Focus input & refresh recents each time dialog opens; lock page scroll
  useEffect(() => {
    if (!isOpen) return undefined;

    setQuery("");
    setActiveIndex(0);
    setRecentIds(readRecentSearchIds());
    setReadingMatches([]);
    setLoadingReadings(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 15);

    const handleGlobalEsc = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener("keydown", handleGlobalEsc, true);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleGlobalEsc, true);
    };
  }, [isOpen, onClose]);

  // Debounced backend search across the user's real glucose readings
  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || !isAuthenticated || trimmed.length < 2) {
      setReadingMatches([]);
      setLoadingReadings(false);
      return undefined;
    }

    let cancelled = false;
    setLoadingReadings(true);

    const timer = setTimeout(() => {
      axiosInstance
        .get("/readings", {
          params: { search: trimmed, limit: 5, sort: "date", order: "DESC" },
        })
        .then((res) => {
          if (cancelled) return;
          const rows = Array.isArray(res.data?.data) ? res.data.data : [];
          const mapped = rows.map((row) => {
            const isoDate = normalizeDateString(row.date);
            const label = formatSlotLabel(row.slot);
            return {
              id: `reading:${row.id}`,
              title: `${label} · ${row.value} mg/dl`,
              description: formatDate(isoDate),
              category: "Readings",
              icon: SLOT_ICON_MAP[row.slot] || "activity",
              path: `/readings?date=${isoDate}`,
            };
          });
          setReadingMatches(mapped);
        })
        .catch(() => {
          if (!cancelled) setReadingMatches([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingReadings(false);
        });
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen, isAuthenticated]);

  const { groups, flatItems } = useMemo(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      const catalogById = new Map(catalog.map((item) => [item.id, item]));
      const recentItems = recentIds
        .map((id) => catalogById.get(id))
        .filter(Boolean)
        .map((item) => ({ ...item, id: `recent:${item.id}`, originalId: item.id }));

      const recentSet = new Set(recentIds);
      const remainingCatalog = catalog.filter((item) => !recentSet.has(item.id));

      const recentGroup = groupSearchResults(recentItems, "Recent");
      const otherGroups = groupSearchResults(remainingCatalog);
      const combinedGroups = [...recentGroup, ...otherGroups];
      return {
        groups: combinedGroups,
        flatItems: combinedGroups.flatMap((g) => g.items),
      };
    }

    const filteredLocal = filterCatalog(catalog, trimmed);
    const combined = [...filteredLocal, ...readingMatches];
    const grouped = groupSearchResults(combined);
    return {
      groups: grouped,
      flatItems: grouped.flatMap((g) => g.items),
    };
  }, [catalog, query, recentIds, readingMatches]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Clamp activeIndex if async results shrink
  useEffect(() => {
    if (flatItems.length > 0 && activeIndex >= flatItems.length) {
      setActiveIndex(flatItems.length - 1);
    }
  }, [flatItems.length, activeIndex]);

  const handleSelect = useCallback(
    (item) => {
      if (!item) return;
      const trackId = item.originalId || item.id;
      saveRecentSearchId(trackId);
      setRecentIds(readRecentSearchIds());

      onClose();

      if (item.action === "openProfile") {
        if (typeof onOpenProfile === "function") onOpenProfile();
      } else if (item.action === "cycleTheme") {
        cycleTheme();
      } else if (item.path) {
        navigate(item.path);
      }
    },
    [cycleTheme, navigate, onClose, onOpenProfile]
  );

  const handleInputKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      }
    } else if (event.key === "Enter") {
      if (flatItems.length > 0) {
        event.preventDefault();
        handleSelect(flatItems[activeIndex] || flatItems[0]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="qs-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Global quick search"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="qs-dialog">
        <QuickSearchInput
          inputRef={inputRef}
          value={query}
          onChange={setQuery}
          onKeyDown={handleInputKeyDown}
          onClear={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
          onClose={onClose}
        />

        <div className="qs-body">
          <QuickSearchResults
            groups={groups}
            flatItems={flatItems}
            query={query}
            activeIndex={activeIndex}
            loadingRemote={loadingReadings}
            onHoverIndex={setActiveIndex}
            onSelect={handleSelect}
          />
        </div>

        <div className="qs-footer">
          <span className="qs-footer-hint">
            <kbd>
              <ArrowUp size={11} strokeWidth={2.2} aria-hidden="true" />
            </kbd>
            <kbd>
              <ArrowDown size={11} strokeWidth={2.2} aria-hidden="true" />
            </kbd>
            <span>Navigate</span>
          </span>
          <span className="qs-footer-hint">
            <kbd>
              <CornerDownLeft size={11} strokeWidth={2.2} aria-hidden="true" />
            </kbd>
            <span>Open</span>
          </span>
          <span className="qs-footer-hint">
            <kbd>ESC</kbd>
            <span>Close</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickSearchDialog;
