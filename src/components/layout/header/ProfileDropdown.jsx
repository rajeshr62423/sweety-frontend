import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  FileText,
  HelpCircle,
  LogOut,
  Moon,
  Palette,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { postLogoutApi } from "../../../redux/auth/api";
import { useTheme } from "../../../theme/ThemeContext";
import { THEME_PREFERENCES } from "../../../theme/tokens";
import Button from "../../common/Button";
import Modal from "../../common/Modal";
import ProfileAvatar from "./ProfileAvatar";

const ProfileDropdown = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, postLogoutLoading } = useSelector((state) => state.auth);
  const { isDark, setThemePreference, cycleTheme } = useTheme();

  const wrapperRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // "profile" | "settings" | "help" | "docs" | "logout"

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const displayName = user?.name || user?.email || "User";
  const email = user?.email || "";
  const roleLabel = user?.role || "Member";

  const openModal = (type) => {
    setMenuOpen(false);
    setActiveModal(type);
  };

  const handleConfirmLogout = async () => {
    setActiveModal(null);
    await dispatch(postLogoutApi());
    navigate("/login", { replace: true });
  };

  const handleDarkToggle = () => {
    setThemePreference(
      isDark ? THEME_PREFERENCES.LIGHT : THEME_PREFERENCES.DARK
    );
  };

  return (
    <>
      <div className="profile-menu-wrap" ref={wrapperRef}>
        <button
          type="button"
          className={`profile-trigger ${menuOpen ? "open" : ""}`.trim()}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="Open account menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <ProfileAvatar name={displayName} imageUrl={user?.avatarUrl} size="sm" />
          <span className="profile-trigger-meta">
            <span className="profile-trigger-name">{displayName}</span>
            <span className="profile-trigger-role">{roleLabel}</span>
          </span>
          <ChevronDown
            size={15}
            strokeWidth={2}
            className={`cselect-chevron ${menuOpen ? "rotated" : ""}`.trim()}
            aria-hidden="true"
          />
        </button>

        {menuOpen && (
          <div className="profile-popover" role="menu" aria-label="Account menu">
            <div className="profile-popover-head">
              <ProfileAvatar name={displayName} imageUrl={user?.avatarUrl} size="md" />
              <div className="profile-head-text">
                <div className="profile-head-name">{displayName}</div>
                {email && <div className="profile-head-email">{email}</div>}
                <span className="profile-role-badge">{roleLabel}</span>
              </div>
            </div>

            <div className="profile-menu-group">
              <button
                type="button"
                role="menuitem"
                className="profile-menu-item"
                onClick={() => openModal("profile")}
              >
                <User size={16} strokeWidth={1.9} />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="profile-menu-item"
                onClick={() => openModal("settings")}
              >
                <Settings size={16} strokeWidth={1.9} />
                <span>Account Settings</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="profile-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/reports");
                }}
              >
                <Bell size={16} strokeWidth={1.9} />
                <span>Daily Summary</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="profile-menu-item"
                onClick={() => {
                  cycleTheme();
                }}
              >
                <Palette size={16} strokeWidth={1.9} />
                <span>Cycle Appearance</span>
              </button>
            </div>

            <div className="profile-menu-group">
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={isDark}
                className="profile-menu-item profile-toggle-row"
                onClick={handleDarkToggle}
              >
                <span className="profile-toggle-left">
                  {isDark ? (
                    <Moon size={16} strokeWidth={1.9} />
                  ) : (
                    <Sun size={16} strokeWidth={1.9} />
                  )}
                  <span>Dark Mode</span>
                </span>
                <span
                  className={`ui-switch ${isDark ? "on" : ""}`.trim()}
                  aria-hidden="true"
                >
                  <span className="ui-switch-thumb" />
                </span>
              </button>
            </div>

            <div className="profile-menu-group">
              <button
                type="button"
                role="menuitem"
                className="profile-menu-item"
                onClick={() => openModal("help")}
              >
                <HelpCircle size={16} strokeWidth={1.9} />
                <span>Help & Support</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="profile-menu-item"
                onClick={() => openModal("docs")}
              >
                <FileText size={16} strokeWidth={1.9} />
                <span>Documentation</span>
              </button>
            </div>

            <div className="profile-menu-group">
              <button
                type="button"
                role="menuitem"
                className="profile-menu-item danger"
                onClick={() => openModal("logout")}
              >
                <LogOut size={16} strokeWidth={1.9} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* My Profile / Account Settings Modal */}
      <Modal
        isOpen={activeModal === "profile" || activeModal === "settings"}
        size="md"
        title={activeModal === "settings" ? "Account Settings" : "My Profile"}
        description="Your Sweety account details."
        onClose={() => setActiveModal(null)}
        footer={
          <Button variant="outlined" onClick={() => setActiveModal(null)}>
            Close
          </Button>
        }
      >
        <div className="notice infobox">
          Profile editing is not yet enabled in this version.
        </div>
        <div className="field">
          <label>Name</label>
          <input type="text" value={displayName} disabled readOnly />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={email || "—"} disabled readOnly />
        </div>
        <div className="field">
          <label>Role</label>
          <input type="text" value={roleLabel} disabled readOnly />
        </div>
      </Modal>

      {/* Help & Support Modal */}
      <Modal
        isOpen={activeModal === "help"}
        size="sm"
        title="Help & Support"
        description="Quick guidance for Sweety Tracker."
        onClose={() => setActiveModal(null)}
        footer={
          <Button variant="primary" onClick={() => setActiveModal(null)}>
            Got it
          </Button>
        }
      >
        <p className="muted" style={{ marginTop: 0 }}>
          Track up to 4 glucose readings per day across Morning (fasting), After
          breakfast, After lunch, and After dinner (40–600 mg/dl).
        </p>
        <p className="muted" style={{ marginBottom: 0 }}>
          Use <strong>Ctrl + K</strong> (or <strong>⌘ + K</strong>) anywhere to
          jump quickly between views, and use <strong>Export</strong> on Readings
          or Reports to download CSV or PDF copies.
        </p>
      </Modal>

      {/* Documentation Modal */}
      <Modal
        isOpen={activeModal === "docs"}
        size="sm"
        title="Documentation"
        description="Reference rules & shortcuts."
        onClose={() => setActiveModal(null)}
        footer={
          <Button variant="outlined" onClick={() => setActiveModal(null)}>
            Close
          </Button>
        }
      >
        <div className="doc-list">
          <div className="doc-row">
            <span>Allowed glucose range</span>
            <strong>40 – 600 mg/dl</strong>
          </div>
          <div className="doc-row">
            <span>Daily slot limit</span>
            <strong>4 readings / day</strong>
          </div>
          <div className="doc-row">
            <span>Export formats</span>
            <strong>CSV (UTF-8), PDF</strong>
          </div>
          <div className="doc-row">
            <span>Quick search</span>
            <strong>Ctrl + K / ⌘ + K</strong>
          </div>
        </div>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={activeModal === "logout"}
        size="sm"
        title="Sign out of Sweety?"
        description="You will need to sign back in to access your readings."
        onClose={() => setActiveModal(null)}
        closeDisabled={postLogoutLoading}
        footer={
          <>
            <Button
              variant="outlined"
              onClick={() => setActiveModal(null)}
              disabled={postLogoutLoading}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={postLogoutLoading}
              onClick={handleConfirmLogout}
            >
              {postLogoutLoading ? "Signing out..." : "Sign Out"}
            </Button>
          </>
        }
      >
        <p className="muted" style={{ margin: 0 }}>
          Signed in as <strong>{email || displayName}</strong>.
        </p>
      </Modal>
    </>
  );
};

export default ProfileDropdown;
