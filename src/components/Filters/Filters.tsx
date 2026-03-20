import { useEffect, useRef, useState } from 'react'
import type { FilterState } from '../../types'
import styles from './Filters.module.css'

interface Props {
  filters: FilterState
  onFilterChange: (filters: FilterState) => void
  onClear: () => void
}

export function Filters({ filters, onFilterChange, onClear }: Props) {
  const [searchInput, setSearchInput] = useState(filters.search ?? '')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sincronizar searchInput si los filtros se limpian externamente
  useEffect(() => {
    setSearchInput(filters.search ?? '')
  }, [filters.search])

  function handleChange(key: keyof FilterState, value: string) {
    if (key === 'amountMin' || key === 'amountMax') {
      const num = value === '' ? undefined : Number(value)
      onFilterChange({ ...filters, [key]: num })
    } else {
      onFilterChange({ ...filters, [key]: value === '' ? undefined : value })
    }
  }

  function handleSearchChange(value: string) {
    setSearchInput(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      onFilterChange({ ...filters, search: value === '' ? undefined : value })
    }, 300)
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.grid}>
        <div className={styles.field}>
          <label>Desde</label>
          <input
            type="date"
            value={filters.dateFrom ?? ''}
            onChange={e => handleChange('dateFrom', e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label>Hasta</label>
          <input
            type="date"
            value={filters.dateTo ?? ''}
            onChange={e => handleChange('dateTo', e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label>Tipo</label>
          <select value={filters.type ?? ''} onChange={e => handleChange('type', e.target.value)}>
            <option value="">Todos</option>
            <option value="credit">Crédito</option>
            <option value="debit">Débito</option>
          </select>
        </div>

        <div className={styles.field}>
          <label>Estado</label>
          <select value={filters.status ?? ''} onChange={e => handleChange('status', e.target.value)}>
            <option value="">Todos</option>
            <option value="completed">Completada</option>
            <option value="pending">Pendiente</option>
            <option value="failed">Fallida</option>
          </select>
        </div>

        <div className={styles.field}>
          <label>Moneda</label>
          <select value={filters.currency ?? ''} onChange={e => handleChange('currency', e.target.value)}>
            <option value="">Todas</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="CLP">CLP</option>
            <option value="BTC">BTC</option>
          </select>
        </div>

        <div className={styles.field}>
          <label>Monto mín.</label>
          <input
            type="number"
            min="0"
            value={filters.amountMin ?? ''}
            onChange={e => handleChange('amountMin', e.target.value)}
            placeholder="0"
          />
        </div>

        <div className={styles.field}>
          <label>Monto máx.</label>
          <input
            type="number"
            min="0"
            value={filters.amountMax ?? ''}
            onChange={e => handleChange('amountMax', e.target.value)}
            placeholder="∞"
          />
        </div>

        <div className={styles.field}>
          <label>Buscar</label>
          <input
            type="text"
            value={searchInput}
            onChange={e => handleSearchChange(e.target.value)}
            placeholder="Descripción, cuenta, ID..."
          />
        </div>
      </div>

      <div className={styles.footer}>
        <button className={styles.clearButton} onClick={onClear}>
          Limpiar filtros
        </button>
      </div>
    </div>
  )
}
