import type { FetchParams } from '../types'
import { fetchTransactions } from '../services/mockServer'

function formatDate(isoDate: string): string {
  const d = new Date(isoDate)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  const HH = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${dd}/${mm}/${yyyy} ${HH}:${min}`
}

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export async function exportToCsv(params: Pick<FetchParams, 'filters'>): Promise<void> {
  const result = await fetchTransactions({ ...params, page: 1, pageSize: 10000 })

  const headers = ['Fecha', 'Descripción', 'Tipo', 'Estado', 'Monto', 'Moneda', 'Cuenta Origen', 'Cuenta Destino']

  const rows = result.data.map(t => [
    formatDate(t.date),
    t.description,
    t.type === 'credit' ? 'Crédito' : 'Débito',
    t.status,
    String(t.amount),
    t.currency,
    t.accountOrigin,
    t.accountDestination,
  ].map(escapeCsv).join(','))

  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  const filename = `movimientos-${yyyy}-${mm}-${dd}.csv`

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
