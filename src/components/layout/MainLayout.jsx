import React, { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { STORAGE_KEYS } from "../../utils/constants";
import AppHeader from "./header/AppHeader";
import AppSidebar from "./sidebar/AppSidebar";

function getInitialCollapsedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED);
    if (saved === "true") return true;
    if (saved === "false") return false;
  } catch {
    // Ignore storage errors
  }

  if (typeof window !== "undefined") {
    return window.innerWidth >= 721 && window.innerWidth <= 1024;
  }
  return false;
}

const MainLayout = () => {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(getInitialCollapsedState);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearchOpen, setQuickSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const handleToggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleOpenMobile = useCallback(() => setMobileOpen(true), []);
  const handleCloseMobile = useCallback(() => setMobileOpen(false), []);
  const handleOpenQuickSearch = useCallback(() => setQuickSearchOpen(true), []);
  const handleCloseQuickSearch = useCallback(() => setQuickSearchOpen(false), []);
  const handleOpenProfile = useCallback(() => setProfileOpen(true), []);
  const handleCloseProfile = useCallback(() => setProfileOpen(false), []);

  return (
    <div className={`app-shell ${collapsed ? "sb-is-collapsed" : ""}`.trim()}>
      <AppSidebar
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={handleCloseMobile}
        profileOpen={profileOpen}
        onOpenProfile={handleOpenProfile}
        onCloseProfile={handleCloseProfile}
      />

      <div className="main-column">
        <AppHeader
          showBrand={false}
          sidebarCollapsed={collapsed}
          onToggleSidebar={handleToggleCollapse}
          onOpenMobileMenu={handleOpenMobile}
          quickSearchOpen={quickSearchOpen}
          onOpenQuickSearch={handleOpenQuickSearch}
          onCloseQuickSearch={handleCloseQuickSearch}
          onOpenProfile={handleOpenProfile}
        />
        <main className="main">
          <Outlet />
        </main>
        <footer className="footer-note">
          Sweety · Blood Glucose Tracker
        </footer>
      </div>
    </div>
  );
};

export default MainLayout;
