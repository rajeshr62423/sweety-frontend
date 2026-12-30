import React, { useEffect, useMemo, useRef, useState } from "react";
import { Bell, CheckCircle2, Clock } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../services/axios";
import { MAX_READINGS_PER_DAY } from "../../../utils/constants";
import { todayISO } from "../../../utils/dateUtils";

const NotificationDropdown = () => {
  const navigate = useNavigate();
  const wrapperRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [todayCount, setTodayCount] = useState(0);

  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const postReadingData = useSelector((state) => state.readings.postReadingData);
  const putReadingData = useSelector((state) => state.readings.putReadingData);
  const deleteReadingData = useSelector(
    (state) => state.readings.deleteReadingData
  );

  // Fetch accurate today count from backend so active table filters/pagination
  // or visiting /reports first never produce a stale notification count.
  useEffect(() => {
    if (!isAuthenticated) {
      setTodayCount(0);
      return undefined;
    }

    let cancelled = false;
    const today = todayISO();

    axiosInstance
      .get("/readings", { params: { date: today, count: "all" } })
      .then((res) => {
        if (cancelled) return;
        const rows = Array.isArray(res.data?.data) ? res.data.data : [];
        const total =
          typeof res.data?.pagination?.total_records === "number"
            ? res.data.pagination.total_records
            : rows.length;
        setTodayCount(total);
      })
      .catch(() => {
        // Keep last known count on transient network failure
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, postReadingData, putReadingData, deleteReadingData]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const notifications = useMemo(() => {
    const items = [];
    if (todayCount >= MAX_READINGS_PER_DAY) {
      items.push({
        id: "today-complete",
        icon: "done",
        title: "Daily goal complete",
        description: `All ${MAX_READINGS_PER_DAY} readings logged for today.`,
        path: "/reports",
      });
    } else {
      const remaining = MAX_READINGS_PER_DAY - todayCount;
      items.push({
        id: "today-remaining",
        icon: "clock",
        title: `${todayCount} of ${MAX_READINGS_PER_DAY} readings logged today`,
        description: `${remaining} slot${remaining === 1 ? "" : "s"} remaining for today.`,
        path: "/readings",
      });
    }

    items.push({
      id: "monthly-report",
      icon: "done",
      title: "Reports are up to date",
      description: "View your Daily, MTD, and Previous month summaries.",
      path: "/reports",
    });

    return items;
  }, [todayCount]);

  return (
    <div className="hdr-notif-wrap" ref={wrapperRef}>
      <button
        type="button"
        className={`hdr-icon-btn ${isOpen ? "open" : ""}`.trim()}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label="Notifications"
        title="Notifications"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Bell size={17} strokeWidth={1.9} />
        <span className="hdr-notif-dot" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="hdr-notif-popover" role="menu" aria-label="Notifications">
          <div className="hdr-popover-header">
            <span>Notifications</span>
            <span className="badge">{notifications.length}</span>
          </div>

          <div className="hdr-notif-list">
            {notifications.map((note) => (
              <button
                key={note.id}
                type="button"
                role="menuitem"
                className="hdr-notif-item"
                onClick={() => {
                  setIsOpen(false);
                  navigate(note.path);
                }}
              >
                <span className="hdr-notif-icon" aria-hidden="true">
                  {note.icon === "done" ? (
                    <CheckCircle2 size={16} strokeWidth={2} />
                  ) : (
                    <Clock size={16} strokeWidth={2} />
                  )}
                </span>
                <span className="hdr-notif-text">
                  <span className="hdr-notif-title">{note.title}</span>
                  <span className="hdr-notif-desc">{note.description}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
