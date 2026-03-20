import { useState } from 'react'
import type { Transaction } from '../../types'
import { formatCurrency } from '../../utils/formatCurrency'
import { SkeletonRow } from './SkeletonRow'
import styles from './TransactionTable.module.css'

interface Props {
  data: Transaction[]
  loading: boolean
  error: string | null
  onRetry: () => void
}

type SortKey = 'date' | 'amount'
type SortDir = 'asc' | 'desc'

function formatDate(iso: string): string {
  const d = new Date(iso)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  const HH = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${dd}/${mm}/${yyyy} ${HH}:${min}`
}

function badgeClass(status: Transaction['status']): string {
  if (status === 'completed') return styles.badgeCompleted
  if (status === 'pending') return styles.badgePending
  return styles.badgeFailed
}

function statusLabel(status: Transaction['status']): string {
  if (status === 'completed') return 'Completada'
  if (status === 'pending') return 'Pendiente'
  return 'Fallida'
}

export function TransactionTable({ data, loading, error, onRetry }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const sorted = [...data].sort((a, b) => {
    let diff = 0
    if (sortKey === 'date') {
      diff = new Date(a.date).getTime() - new Date(b.date).getTime()
    } else {
      diff = a.amount - b.amount
    }
    return sortDir === 'asc' ? diff : -diff
  })

  const sortIcon = (key: SortKey) => {
    if (sortKey !== key) return <span className={styles.sortIcon}>↕</span>
    return <span className={styles.sortIcon}>{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.sortable} onClick={() => toggleSort('date')}>
              Fecha {sortIcon('date')}
            </th>
            <th>Descripción</th>
            <th>Tipo</th>
            <th>Estado</th>
            <th className={styles.sortable} onClick={() => toggleSort('amount')}>
              Monto {sortIcon('amount')}
            </th>
            <th>Cuenta Origen</th>
            <th>Destino</th>
          </tr>
        </thead>
        <tbody>
          {loading && Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)}

          {!loading && error && (
            <tr>
              <td colSpan={7}>
                <div className={styles.errorState}>
                  <p>{error}</p>
                  <button className={styles.retryButton} onClick={onRetry}>Reintentar</button>
                </div>
              </td>
            </tr>
          )}

          {!loading && !error && sorted.length === 0 && (
            <tr>
              <td colSpan={7}>
                <div className={styles.emptyState}>No se encontraron transacciones.</div>
              </td>
            </tr>
          )}

          {!loading && !error && sorted.map(t => (
            <tr key={t.id} className={t.status === 'failed' ? styles.rowFailed : ''}>
              <td>{formatDate(t.date)}</td>
              <td>
                <span>{t.description}</span>
              </td>
              <td>
                <span className={t.type === 'credit' ? styles.credit : styles.debit}>
                  {t.type === 'credit' ? 'Crédito' : 'Débito'}
                </span>
              </td>
              <td>
                <span className={`${styles.badge} ${badgeClass(t.status)}`}>
                  {statusLabel(t.status)}
                </span>
              </td>
              <td className={t.type === 'credit' ? styles.credit : styles.debit}>
                {formatCurrency(t.amount, t.currency)}
              </td>
              <td>{t.accountOrigin}</td>
              <td>
                <span className={styles.infoCell}>
                  <span className={styles.infoIcon}>ℹ️</span>
                  <span className={styles.tooltip}>{t.accountDestination}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
