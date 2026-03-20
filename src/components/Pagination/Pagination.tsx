import styles from './Pagination.module.css'

interface Props {
  page: number
  totalPages: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: 10 | 25 | 50) => void
}

export function Pagination({ page, totalPages, total, pageSize, onPageChange, onPageSizeChange }: Props) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.info}>
        {total} registros · Página {page} de {totalPages}
      </div>

      <div className={styles.controls}>
        <button
          className={styles.btn}
          onClick={() => onPageChange(1)}
          disabled={page === 1}
          title="Primera"
        >
          «
        </button>
        <button
          className={styles.btn}
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          title="Anterior"
        >
          ‹
        </button>
        <span className={styles.pageIndicator}>{page}</span>
        <button
          className={styles.btn}
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          title="Siguiente"
        >
          ›
        </button>
        <button
          className={styles.btn}
          onClick={() => onPageChange(totalPages)}
          disabled={page === totalPages}
          title="Última"
        >
          »
        </button>
      </div>

      <div className={styles.sizeSelector}>
        <label>Por página:</label>
        <select
          value={pageSize}
          onChange={e => onPageSizeChange(Number(e.target.value) as 10 | 25 | 50)}
        >
          <option value={10}>10</option>
          <option value={25}>25</option>
          <option value={50}>50</option>
        </select>
      </div>
    </div>
  )
}
