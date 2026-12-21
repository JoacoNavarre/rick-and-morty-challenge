import styles from "./Pagination.module.css";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label: string;
  disabled?: boolean;
}

export function Pagination({ page, totalPages, onPageChange, label, disabled = false }: PaginationProps) {
  if (totalPages <= 1) return null;
  const isFirst = page <= 1;
  const isLast = page >= totalPages;

  return (
    <nav className={styles.pagination} aria-label={label}>
      <button type="button" onClick={() => onPageChange(1)} disabled={disabled || isFirst} aria-label="First page">
        «
      </button>
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={disabled || isFirst} aria-label="Previous page">
        ‹ Prev
      </button>
      <span className={styles.status} aria-live="polite">
        Page <strong>{page}</strong> of {totalPages}
      </span>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={disabled || isLast} aria-label="Next page">
        Next ›
      </button>
      <button type="button" onClick={() => onPageChange(totalPages)} disabled={disabled || isLast} aria-label="Last page">
        »
      </button>
    </nav>
  );
}
