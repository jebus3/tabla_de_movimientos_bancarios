import type { FilterState } from '../types'

export function filtersToParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)
  if (filters.type) params.set('type', filters.type)
  if (filters.status) params.set('status', filters.status)
  if (filters.currency) params.set('currency', filters.currency)
  if (filters.amountMin !== undefined) params.set('amountMin', String(filters.amountMin))
  if (filters.amountMax !== undefined) params.set('amountMax', String(filters.amountMax))
  if (filters.search) params.set('search', filters.search)

  return params
}

export function paramsToFilters(params: URLSearchParams): FilterState {
  const filters: FilterState = {}

  const dateFrom = params.get('dateFrom')
  if (dateFrom) filters.dateFrom = dateFrom

  const dateTo = params.get('dateTo')
  if (dateTo) filters.dateTo = dateTo

  const type = params.get('type')
  if (type === 'credit' || type === 'debit') filters.type = type

  const status = params.get('status')
  if (status === 'completed' || status === 'pending' || status === 'failed') filters.status = status

  const currency = params.get('currency')
  if (currency === 'USD' || currency === 'EUR' || currency === 'CLP' || currency === 'BTC') filters.currency = currency

  const amountMin = params.get('amountMin')
  if (amountMin) filters.amountMin = Number(amountMin)

  const amountMax = params.get('amountMax')
  if (amountMax) filters.amountMax = Number(amountMax)

  const search = params.get('search')
  if (search) filters.search = search

  return filters
}
