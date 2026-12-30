import React from "react";

const FilterSection = ({ title, children }) => {
  return (
    <div className="filter-section">
      {title && <div className="filter-section-title">{title}</div>}
      <div className="filter-section-body">{children}</div>
    </div>
  );
};

export default FilterSection;
