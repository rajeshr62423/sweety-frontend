import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Loader from "../components/common/Loader";
import Header from "../components/layout/Header";

const ProtectedRoute = () => {
  const { isAuthenticated, authChecked, getMeLoading } = useSelector(
    (state) => state.auth
  );
  const location = useLocation();

  if (!authChecked || getMeLoading) {
    return (
      <>
        <Header />
        <Loader fullPage message="Checking your session..." />
      </>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
