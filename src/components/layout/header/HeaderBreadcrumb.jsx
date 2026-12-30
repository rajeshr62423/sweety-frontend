import React from "react";
import { ChevronRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { formatDate } from "../../../utils/dateUtils";

const ROUTE_LABELS = {
  "/readings": "Readings",
  "/reports": "Reports",
};

const HeaderBreadcrumb = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const range = params.get("range");
  const dateParam = params.get("date");
  const view = params.get("view");

  const primaryLabel = ROUTE_LABELS[location.pathname] || "Dashboard";
  let subLabel = null;

  if (location.pathname === "/readings" && dateParam) {
    subLabel = formatDate(dateParam);
  } else if (location.pathname === "/readings" && range) {
    subLabel = `Last ${range} Days`;
  } else if (location.pathname === "/reports" && view === "daily") {
    subLabel = "Daily Details";
  }

  return (
    <nav className="hdr-breadcrumb" aria-label="Breadcrumb">
      <Link to="/readings" className="hdr-crumb-link">
        Dashboard
      </Link>
      <ChevronRight size={14} strokeWidth={2} className="hdr-crumb-sep" aria-hidden="true" />
      {subLabel ? (
        <>
          <Link to={location.pathname} className="hdr-crumb-link">
            {primaryLabel}
          </Link>
          <ChevronRight size={14} strokeWidth={2} className="hdr-crumb-sep" aria-hidden="true" />
          <span className="hdr-crumb-current" aria-current="page">
            {subLabel}
          </span>
        </>
      ) : (
        <span className="hdr-crumb-current" aria-current="page">
          {primaryLabel}
        </span>
      )}
    </nav>
  );
};

export default HeaderBreadcrumb;
