import { useState } from 'react'
import type { FilterState } from '../../types'
import { exportToCsv } from '../../utils/exportCsv'
import styles from './ExportButton.module.css'

interface Props {
  filters: FilterState
}

export function ExportButton({ filters }: Props) {
  const [loading, setLoading] = useState(false)

  async function handleExport() {
    setLoading(true)
    try {
      await exportToCsv({ filters })
    } finally {
      setLoading(false)
    }
  }

  return (
    <button className={styles.btn} onClick={handleExport} disabled={loading}>
      {loading ? 'Generando...' : 'Exportar CSV'}
    </button>
  )
}
