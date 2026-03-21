import { useTransactions } from './hooks/useTransactions'
import { useTheme } from './hooks/useTheme'
import { TransactionTable } from './components/TransactionTable/TransactionTable'
import { Filters } from './components/Filters/Filters'
import { Pagination } from './components/Pagination/Pagination'
import { ExportButton } from './components/ExportButton/ExportButton'
import { ThemeToggle } from './components/ThemeToggle/ThemeToggle'
import styles from './App.module.css'
import './index.css'

function App() {
  const { theme, toggle } = useTheme()

  const {
    data, loading, error, total, totalPages,
    page, pageSize, filters,
    setFilters, setPage, setPageSize, clearFilters, retry,
  } = useTransactions()

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerBrand}>
          <img src="/Logo-Yol1.png" alt="yol1.com" className={styles.logoImg} />
          <div className={styles.headerSub}>Movimientos Bancarios</div>
        </div>
        <div className={styles.headerActions}>
          <ThemeToggle theme={theme} onToggle={toggle} />
          <ExportButton filters={filters} />
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.content}>
          <Filters filters={filters} onFilterChange={setFilters} onClear={clearFilters} />

          <div className={styles.tableCard}>
            <TransactionTable data={data} loading={loading} error={error} onRetry={retry} />

            {!error && (
              <div className={styles.paginationWrapper}>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  total={total}
                  pageSize={pageSize}
                  onPageChange={setPage}
                  onPageSizeChange={setPageSize}
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
