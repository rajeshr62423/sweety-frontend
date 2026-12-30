import React from "react";
import { Menu } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import SweetyLogo from "../../common/SweetyLogo";
import SidebarCollapseButton from "../sidebar/SidebarCollapseButton";
import HeaderBreadcrumb from "./HeaderBreadcrumb";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";
import HeaderQuickSearch from "./search/HeaderQuickSearch";
import ThemeSwitcher from "./ThemeSwitcher";

const AppHeader = ({
  showBrand = true,
  sidebarCollapsed = false,
  onToggleSidebar,
  onOpenMobileMenu,
  quickSearchOpen = false,
  onOpenQuickSearch,
  onCloseQuickSearch,
  onOpenProfile,
}) => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <header className="topbar">
      <div className="topbar-left">
        {onOpenMobileMenu && (
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Open navigation menu"
            onClick={onOpenMobileMenu}
          >
            <Menu size={20} strokeWidth={1.9} />
          </button>
        )}

        {showBrand ? (
          <Link to={isAuthenticated ? "/readings" : "/login"} className="brand">
            <SweetyLogo size={32} />
            <span>Sweety</span>
          </Link>
        ) : (
          <div className="topbar-context">
            {onToggleSidebar && (
              <SidebarCollapseButton
                collapsed={sidebarCollapsed}
                onClick={onToggleSidebar}
                className="hdr-sidebar-toggle"
              />
            )}
            <HeaderBreadcrumb />
          </div>
        )}
      </div>

      {isAuthenticated && onOpenQuickSearch && onCloseQuickSearch && (
        <div className="topbar-center">
          <HeaderQuickSearch
            isOpen={quickSearchOpen}
            onOpen={onOpenQuickSearch}
            onClose={onCloseQuickSearch}
            onOpenProfile={onOpenProfile}
          />
        </div>
      )}

      <div className="topbar-actions">
        {isAuthenticated && <NotificationDropdown />}

        <ThemeSwitcher />

        {isAuthenticated && <ProfileDropdown />}
      </div>
    </header>
  );
};

export default AppHeader;
