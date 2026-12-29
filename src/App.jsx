import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Readings from "./pages/readings/Readings";
import Reports from "./pages/reports/Reports";
import { clearAuthSession } from "./redux/auth/action";
import { getMeApi } from "./redux/auth/api";
import ProtectedRoute from "./routes/ProtectedRoute";
import { registerUnauthorizedHandler } from "./services/axios";
import { getStoredToken } from "./utils/storage";

const USE_COOKIE_AUTH =
  String(import.meta.env.VITE_WITH_CREDENTIALS).toLowerCase() === "true";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      dispatch(clearAuthSession());
    });

    if (getStoredToken() || USE_COOKIE_AUTH) {
      dispatch(getMeApi());
    } else {
      dispatch(clearAuthSession());
    }
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/readings" element={<Readings />} />
            <Route path="/reports" element={<Reports />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/readings" replace />} />
        <Route path="*" element={<Navigate to="/readings" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
