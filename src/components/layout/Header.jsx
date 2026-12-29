import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { postLogoutApi } from "../../redux/auth/api";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, postLogoutLoading } = useSelector(
    (state) => state.auth
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await dispatch(postLogoutApi());
    navigate("/login", { replace: true });
  };

  const displayName = user?.name || user?.email || "User";
  const avatarInitial = (displayName[0] || "U").toUpperCase();

  return (
    <header className="topbar">
      <Link to={isAuthenticated ? "/readings" : "/login"} className="brand">
        <span className="drop-logo" aria-hidden="true" />
        <span>Sweety</span>
      </Link>

      {isAuthenticated && (
        <div className="user-menu" ref={menuRef}>
          <span className="avatar" aria-hidden="true">
            {avatarInitial}
          </span>
          <span className="user-name">{displayName}</span>
          <button
            type="button"
            className="icon-btn"
            title="Account menu"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ⌄
          </button>

          {menuOpen && (
            <div className="panel account-dropdown" role="menu">
              <div className="account-dropdown-header">
                <div className="account-dropdown-name">{displayName}</div>
                {user?.email && (
                  <div className="account-dropdown-email">{user.email}</div>
                )}
              </div>
              <button
                type="button"
                className="nav-btn"
                role="menuitem"
                onClick={handleLogout}
                disabled={postLogoutLoading}
              >
                <span className="nav-icon" aria-hidden="true">
                  ↪
                </span>
                <span>{postLogoutLoading ? "Logging out..." : "Log out"}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
