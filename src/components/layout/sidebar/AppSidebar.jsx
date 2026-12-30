import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { useTheme } from "../../../theme/ThemeContext";
import { STORAGE_KEYS } from "../../../utils/constants";
import Button from "../../common/Button";
import Modal from "../../common/Modal";
import MobileSidebarDrawer from "./MobileSidebarDrawer";
import { isParentGroupActive, navigationConfig } from "./navigationConfig";
import SidebarFooter from "./SidebarFooter";
import SidebarHeader from "./SidebarHeader";
import SidebarNavigation from "./SidebarNavigation";

function readStoredExpandedGroups() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SIDEBAR_EXPANDED_GROUPS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch {
    // Ignore storage parse errors
  }
  return { readings: true, reports: true };
}

function saveExpandedGroups(next) {
  try {
    localStorage.setItem(
      STORAGE_KEYS.SIDEBAR_EXPANDED_GROUPS,
      JSON.stringify(next)
    );
  } catch {
    // Ignore storage errors
  }
}

const AppSidebar = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  profileOpen: controlledProfileOpen,
  onOpenProfile,
  onCloseProfile,
}) => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const { cycleTheme } = useTheme();

  const [expandedGroups, setExpandedGroups] = useState(
    readStoredExpandedGroups
  );
  const [openPopoverId, setOpenPopoverId] = useState(null);
  const [internalProfileOpen, setInternalProfileOpen] = useState(false);

  const profileOpen =
    controlledProfileOpen !== undefined
      ? controlledProfileOpen
      : internalProfileOpen;

  const openProfile = useCallback(() => {
    if (typeof onOpenProfile === "function") {
      onOpenProfile();
    } else {
      setInternalProfileOpen(true);
    }
  }, [onOpenProfile]);

  const closeProfile = useCallback(() => {
    if (typeof onCloseProfile === "function") {
      onCloseProfile();
    } else {
      setInternalProfileOpen(false);
    }
  }, [onCloseProfile]);

  // Auto-expand any parent group whose child route is currently active
  useEffect(() => {
    setExpandedGroups((prev) => {
      let changed = false;
      const next = { ...prev };
      navigationConfig.forEach((group) => {
        group.items.forEach((item) => {
          if (item.children && isParentGroupActive(item, location)) {
            if (!next[item.id]) {
              next[item.id] = true;
              changed = true;
            }
          }
        });
      });
      if (changed) {
        saveExpandedGroups(next);
        return next;
      }
      return prev;
    });
    setOpenPopoverId(null);
  }, [location]);

  useEffect(() => {
    if (!collapsed) setOpenPopoverId(null);
  }, [collapsed]);

  const handleToggleExpand = useCallback((groupId) => {
    setExpandedGroups((prev) => {
      const next = { ...prev, [groupId]: !prev[groupId] };
      saveExpandedGroups(next);
      return next;
    });
  }, []);

  const handleTogglePopover = useCallback((groupId) => {
    setOpenPopoverId((current) => (current === groupId ? null : groupId));
  }, []);

  const handleClosePopover = useCallback(() => {
    setOpenPopoverId(null);
  }, []);

  const handleAction = useCallback(
    (actionName) => {
      if (actionName === "openProfile") {
        openProfile();
      } else if (actionName === "cycleTheme") {
        cycleTheme();
      }
    },
    [cycleTheme, openProfile]
  );

  return (
    <>
      {/* Persistent Desktop / Tablet Sidebar */}
      <aside
        className={`sb-desktop ${collapsed ? "collapsed" : "expanded"}`.trim()}
        aria-label="Sidebar navigation"
      >
        <SidebarHeader
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
        />

        <SidebarNavigation
          groups={navigationConfig}
          collapsed={collapsed}
          expandedGroups={expandedGroups}
          openPopoverId={openPopoverId}
          onToggleExpand={handleToggleExpand}
          onTogglePopover={handleTogglePopover}
          onClosePopover={handleClosePopover}
          onAction={handleAction}
        />

        <SidebarFooter
          user={user}
          collapsed={collapsed}
          onOpenProfile={openProfile}
          onToggleCollapse={onToggleCollapse}
        />
      </aside>

      {/* Slide-in Mobile Drawer */}
      <MobileSidebarDrawer
        isOpen={mobileOpen}
        onClose={onCloseMobile}
        groups={navigationConfig}
        expandedGroups={expandedGroups}
        onToggleExpand={handleToggleExpand}
        onAction={handleAction}
        user={user}
        onOpenProfile={openProfile}
      />

      {/* Profile Modal */}
      <Modal
        isOpen={profileOpen}
        size="md"
        title="My Profile"
        description="Your Sweety account details."
        onClose={closeProfile}
        titleId="profile-modal-title"
        footer={
          <Button variant="outlined" onClick={closeProfile}>
            Close
          </Button>
        }
      >
        <div className="notice infobox">
          Profile editing is not yet enabled in this version.
        </div>
        <div className="field">
          <label>Name</label>
          <input type="text" value={user?.name || "—"} disabled readOnly />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={user?.email || "—"} disabled readOnly />
        </div>
        <div className="field">
          <label>Role</label>
          <input type="text" value={user?.role || "Member"} disabled readOnly />
        </div>
      </Modal>
    </>
  );
};

export default AppSidebar;
