export type Currency = 'USD' | 'EUR' | 'CLP' | 'BTC'
export type TransactionType = 'credit' | 'debit'
export type TransactionStatus = 'completed' | 'pending' | 'failed'

export interface Transaction {
  id: string
  date: string
  description: string
  type: TransactionType
  status: TransactionStatus
  amount: number
  currency: Currency
  accountOrigin: string
  accountDestination: string
}

export interface FetchParams {
  page: number
  pageSize: number
  filters: {
    dateFrom?: string
    dateTo?: string
    type?: TransactionType
    status?: TransactionStatus
    currency?: Currency
    amountMin?: number
    amountMax?: number
    search?: string
  }
}

export interface FetchResult {
  data: Transaction[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type FilterState = FetchParams['filters']
