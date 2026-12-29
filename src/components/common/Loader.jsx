import React from "react";

const Loader = ({ message = "Loading...", fullPage = false }) => {
  return (
    <div
      className={`loader-wrap ${fullPage ? "full-page" : ""}`.trim()}
      role="status"
      aria-live="polite"
    >
      <span className="spinner" aria-hidden="true" />
      {message && <span>{message}</span>}
    </div>
  );
};

export default Loader;
