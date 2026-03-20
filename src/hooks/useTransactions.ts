import { useReducer, useEffect, useCallback, useRef } from 'react'
import type { FilterState, Transaction } from '../types'
import { fetchTransactions } from '../services/mockServer'
import { filtersToParams, paramsToFilters } from '../utils/buildQueryParams'

type PageSize = 10 | 25 | 50

interface State {
  filters: FilterState
  page: number
  pageSize: PageSize
  data: Transaction[]
  total: number
  totalPages: number
  loading: boolean
  error: string | null
}

type Action =
  | { type: 'SET_FILTERS'; payload: FilterState }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_PAGE_SIZE'; payload: PageSize }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: { data: Transaction[]; total: number; totalPages: number; page: number } }
  | { type: 'FETCH_ERROR'; payload: string }

function getInitialPageSize(): PageSize {
  const stored = localStorage.getItem('pageSize')
  if (stored === '25') return 25
  if (stored === '50') return 50
  return 10
}

function getInitialState(): State {
  const params = new URLSearchParams(window.location.search)
  const filters = paramsToFilters(params)
  const pageParam = Number(params.get('page'))
  return {
    filters,
    page: pageParam > 0 ? pageParam : 1,
    pageSize: getInitialPageSize(),
    data: [],
    total: 0,
    totalPages: 1,
    loading: true,
    error: null,
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_FILTERS':
      return { ...state, filters: action.payload, page: 1 }
    case 'SET_PAGE':
      return { ...state, page: action.payload }
    case 'SET_PAGE_SIZE':
      return { ...state, pageSize: action.payload, page: 1 }
    case 'CLEAR_FILTERS':
      return { ...state, filters: {}, page: 1 }
    case 'FETCH_START':
      return { ...state, loading: true, error: null }
    case 'FETCH_SUCCESS':
      return {
        ...state,
        loading: false,
        error: null,
        data: action.payload.data,
        total: action.payload.total,
        totalPages: action.payload.totalPages,
        page: action.payload.page,
      }
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload }
    default:
      return state
  }
}

export function useTransactions() {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState)
  const retryCountRef = useRef(0)

  const load = useCallback(async (filters: FilterState, page: number, pageSize: PageSize) => {
    dispatch({ type: 'FETCH_START' })
    try {
      const result = await fetchTransactions({ filters, page, pageSize })
      dispatch({ type: 'FETCH_SUCCESS', payload: result })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido'
      dispatch({ type: 'FETCH_ERROR', payload: message })
    }
  }, [])

  // Sincronizar URL cuando cambian filtros, página o pageSize
  useEffect(() => {
    const params = filtersToParams(state.filters)
    if (state.page > 1) params.set('page', String(state.page))
    const search = params.toString()
    const newUrl = search ? `${window.location.pathname}?${search}` : window.location.pathname
    window.history.replaceState(null, '', newUrl)
  }, [state.filters, state.page, state.pageSize])

  // Persistir pageSize en localStorage
  useEffect(() => {
    localStorage.setItem('pageSize', String(state.pageSize))
  }, [state.pageSize])

  // Fetch cuando cambian filtros, página o pageSize
  useEffect(() => {
    load(state.filters, state.page, state.pageSize)
  }, [state.filters, state.page, state.pageSize, load, retryCountRef.current]) // eslint-disable-line react-hooks/exhaustive-deps

  const setFilters = useCallback((filters: FilterState) => {
    dispatch({ type: 'SET_FILTERS', payload: filters })
  }, [])

  const setPage = useCallback((page: number) => {
    dispatch({ type: 'SET_PAGE', payload: page })
  }, [])

  const setPageSize = useCallback((pageSize: PageSize) => {
    dispatch({ type: 'SET_PAGE_SIZE', payload: pageSize })
  }, [])

  const clearFilters = useCallback(() => {
    dispatch({ type: 'CLEAR_FILTERS' })
  }, [])

  const retry = useCallback(() => {
    retryCountRef.current += 1
    load(state.filters, state.page, state.pageSize)
  }, [state.filters, state.page, state.pageSize, load])

  return {
    ...state,
    setFilters,
    setPage,
    setPageSize,
    clearFilters,
    retry,
  }
}
