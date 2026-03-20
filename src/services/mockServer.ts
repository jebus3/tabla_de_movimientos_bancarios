import { transactions } from '../data/transactions'
import type { FetchParams, FetchResult, Transaction } from '../types'

export function fetchTransactions(params: FetchParams): Promise<FetchResult> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.1) {
        reject(new Error('Error al cargar las transacciones. Intente nuevamente.'))
        return
      }

      const { filters, page, pageSize } = params

      let result: Transaction[] = [...transactions]

      if (filters.dateFrom) {
        const from = new Date(filters.dateFrom).getTime()
        result = result.filter(t => new Date(t.date).getTime() >= from)
      }

      if (filters.dateTo) {
        const to = new Date(filters.dateTo)
        to.setHours(23, 59, 59, 999)
        result = result.filter(t => new Date(t.date).getTime() <= to.getTime())
      }

      if (filters.type) {
        result = result.filter(t => t.type === filters.type)
      }

      if (filters.status) {
        result = result.filter(t => t.status === filters.status)
      }

      if (filters.currency) {
        result = result.filter(t => t.currency === filters.currency)
      }

      if (filters.amountMin !== undefined) {
        result = result.filter(t => t.amount >= filters.amountMin!)
      }

      if (filters.amountMax !== undefined) {
        result = result.filter(t => t.amount <= filters.amountMax!)
      }

      if (filters.search) {
        const q = filters.search.toLowerCase()
        result = result.filter(t =>
          t.description.toLowerCase().includes(q) ||
          t.accountOrigin.toLowerCase().includes(q) ||
          t.accountDestination.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
        )
      }

      const total = result.length
      const totalPages = Math.max(1, Math.ceil(total / pageSize))
      const safePage = Math.min(page, totalPages)
      const start = (safePage - 1) * pageSize
      const data = result.slice(start, start + pageSize)

      resolve({ data, total, page: safePage, pageSize, totalPages })
    }, 600)
  })
}
