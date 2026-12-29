import React from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

const MainLayout = () => {
  return (
    <>
      <Header />
      <div className="shell">
        <div className="app-layout">
          <Sidebar />
          <div className="main-column">
            <main className="main">
              <Outlet />
            </main>
            <footer className="footer-note">
              Sweety · Blood Glucose Tracker
            </footer>
          </div>
        </div>
      </div>
    </>
  );
};

export default MainLayout;
