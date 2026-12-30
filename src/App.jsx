import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import BrandSplash from "./components/common/BrandSplash";
import AuthLayout from "./components/layout/AuthLayout";
import MainLayout from "./components/layout/MainLayout";
import ForgotPassword from "./pages/auth/ForgotPassword";
import Login from "./pages/auth/Login";
import ResetPassword from "./pages/auth/ResetPassword";
import Signup from "./pages/auth/Signup";
import NotFoundPage from "./pages/errors/NotFoundPage";
import Readings from "./pages/readings/Readings";
import Reports from "./pages/reports/Reports";
import { clearAuthSession } from "./redux/auth/action";
import { bootstrapAuthApi } from "./redux/auth/api";
import ProtectedRoute from "./routes/ProtectedRoute";
import { registerUnauthorizedHandler } from "./services/axios";
import {
  clearLegacyStoredTokens,
  clearStoredToken,
  subscribeLogoutBroadcast,
} from "./utils/storage";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    clearLegacyStoredTokens();

    registerUnauthorizedHandler(() => {
      dispatch(clearAuthSession());
    });

    // Restore authenticated session via HttpOnly refresh cookie
    // (persistent when Remember Me was enabled; session-only otherwise).
    dispatch(bootstrapAuthApi());

    // Keep sibling tabs in sync when user logs out in another tab
    const unsubscribeLogout = subscribeLogoutBroadcast(() => {
      clearStoredToken();
      dispatch(clearAuthSession());
    });

    return () => {
      unsubscribeLogout();
    };
  }, [dispatch]);

  return (
    <>
      <BrandSplash />
      <BrowserRouter>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/register" element={<Navigate to="/signup" replace />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/readings" element={<Readings />} />
              <Route path="/reports" element={<Reports />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/readings" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
