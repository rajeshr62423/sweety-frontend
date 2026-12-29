import React from "react";

const Pagination = ({
  page = 1,
  limit = 10,
  total = 0,
  totalPages = 1,
  onPageChange,
  itemLabel = "items",
}) => {
  if (total <= 0) return null;

  const safeTotalPages = Math.max(1, totalPages);
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="pagination">
      <span>
        Showing {start}–{end} of {total} {itemLabel}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
        >
          ‹
        </button>
        <button type="button" className="active" aria-current="page" disabled>
          {page}
        </button>
        <button
          type="button"
          aria-label="Next page"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= safeTotalPages}
        >
          ›
        </button>
      </div>
    </div>
  );
};

export default Pagination;
