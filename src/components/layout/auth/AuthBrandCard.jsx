import React from "react";
import { Link } from "react-router-dom";
import SweetyLogo from "../../common/SweetyLogo";

/**
 * Floating top-left brand logo card shared across all authentication screens.
 * Displays the Sweety droplet mark on the left and uppercase SWEETY wordmark on the right.
 */
const AuthBrandCard = ({ to = "/login", className = "" }) => {
  return (
    <Link
      to={to}
      className={`auth-brand-card ${className}`.trim()}
      aria-label="Sweety home"
    >
      <SweetyLogo size={28} />
      <span className="auth-brand-name">SWEETY</span>
    </Link>
  );
};

export default AuthBrandCard;
