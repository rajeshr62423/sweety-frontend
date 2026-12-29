import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import Button from "../common/Button";
import Modal from "../common/Modal";
import { useSelector } from "react-redux";

const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <>
      <aside className="sidebar" aria-label="Main navigation">
        <div className="side-title">HEALTH</div>
        <NavLink
          to="/readings"
          className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`.trim()}
        >
          <span className="nav-icon" aria-hidden="true">
            ▦
          </span>
          <span>Readings</span>
        </NavLink>

        <NavLink
          to="/reports"
          className={({ isActive }) => `nav-btn ${isActive ? "active" : ""}`.trim()}
        >
          <span className="nav-icon" aria-hidden="true">
            ▥
          </span>
          <span>Reports</span>
        </NavLink>

        <div className="side-title spaced">ACCOUNT</div>
        <button
          type="button"
          className="nav-btn"
          onClick={() => setProfileOpen(true)}
        >
          <span className="nav-icon" aria-hidden="true">
            ♙
          </span>
          <span>My Profile</span>
        </button>
      </aside>

      <Modal
        isOpen={profileOpen}
        title="My Profile"
        onClose={() => setProfileOpen(false)}
        titleId="profile-modal-title"
      >
        <div className="notice infobox">
          Profile editing is not yet available in this version.
        </div>
        <div className="field">
          <label>Name</label>
          <input type="text" value={user?.name || "—"} disabled readOnly />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={user?.email || "—"} disabled readOnly />
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={() => setProfileOpen(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </>
  );
};

export default Sidebar;
