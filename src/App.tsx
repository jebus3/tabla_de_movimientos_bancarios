import { useTransactions } from './hooks/useTransactions'
import { TransactionTable } from './components/TransactionTable/TransactionTable'
import { Filters } from './components/Filters/Filters'
import { Pagination } from './components/Pagination/Pagination'
import { ExportButton } from './components/ExportButton/ExportButton'
import styles from './App.module.css'
import './index.css'

function App() {
  const {
    data, loading, error, total, totalPages,
    page, pageSize, filters,
    setFilters, setPage, setPageSize, clearFilters, retry,
  } = useTransactions()

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div>
            <h1 className={styles.title}>Movimientos Bancarios</h1>
            <p className={styles.subtitle}>Historial de transacciones de clientes</p>
          </div>
          <ExportButton filters={filters} />
        </div>
      </header>

      <main className={styles.main}>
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
      </main>
    </div>
  )
}

export default App
