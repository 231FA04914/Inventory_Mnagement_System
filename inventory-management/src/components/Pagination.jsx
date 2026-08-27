const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  startIndex,
  pageSize,
  totalItems,
  itemLabel = 'item'
}) => {
  if (totalPages <= 1) return null;

  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const pluralLabel = totalItems !== 1 ? `${itemLabel}s` : itemLabel;

  return (
    <div className="pagination">
      <button
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        disabled={currentPage === 1}
        className="pagination-btn"
      >
        ◀ Previous
      </button>

      <div className="pagination-info">
        <span>Page {currentPage} of {totalPages}</span>
        {totalItems !== undefined && (
          <span className="results-count">
            Showing {startIndex + 1}-{endIndex} of {totalItems} {pluralLabel}
          </span>
        )}
      </div>

      <button
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        disabled={currentPage === totalPages}
        className="pagination-btn"
      >
        Next ▶
      </button>
    </div>
  );
};

export default Pagination;
