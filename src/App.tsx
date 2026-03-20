import { useTransactions } from './hooks/useTransactions'
import { TransactionTable } from './components/TransactionTable/TransactionTable'
import { Filters } from './components/Filters/Filters'
import { Pagination } from './components/Pagination/Pagination'
import { ExportButton } from './components/ExportButton/ExportButton'
import './index.css'

function App() {
  const {
    data, loading, error, total, totalPages,
    page, pageSize, filters,
    setFilters, setPage, setPageSize, clearFilters, retry,
  } = useTransactions()

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b', margin: 0 }}>
          Movimientos Bancarios
        </h1>
        <ExportButton filters={filters} />
      </div>

      <Filters filters={filters} onFilterChange={setFilters} onClear={clearFilters} />

      <TransactionTable data={data} loading={loading} error={error} onRetry={retry} />

      {!error && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  )
}

export default App
