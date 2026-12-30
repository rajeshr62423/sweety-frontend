import React from "react";
import { Outlet } from "react-router-dom";
import AuthBrandCard from "./auth/AuthBrandCard";
import AuthThemeToggle from "./auth/AuthThemeToggle";

/**
 * Dedicated full-viewport layout for all authentication screens
 * (Login, Signup/Register, Forgot Password, Reset Password).
 * Displays floating top-left SWEETY brand card and top-right theme toggle
 * with no global application header or sidebar.
 */
const AuthLayout = () => {
  return (
    <div className="auth-layout">
      <AuthBrandCard />
      <AuthThemeToggle />
      <Outlet />
    </div>
  );
};

export default AuthLayout;
