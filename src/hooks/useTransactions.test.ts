import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useTransactions } from './useTransactions'
import * as mockServer from '../services/mockServer'
import type { FetchResult } from '../types'

// Datos de respuesta base
const baseResult: FetchResult = {
  data: [
    {
      id: 'TXN-00001',
      date: '2024-06-15T10:00:00.000Z',
      description: 'Pago de servicios',
      type: 'credit',
      status: 'completed',
      amount: 1500,
      currency: 'USD',
      accountOrigin: 'CL-001-2024',
      accountDestination: 'CL-100-2024',
    },
  ],
  total: 1,
  page: 1,
  pageSize: 10,
  totalPages: 1,
}

function makeResult(overrides: Partial<FetchResult> = {}): FetchResult {
  return { ...baseResult, ...overrides }
}

beforeEach(() => {
  // Limpiar URL y localStorage antes de cada test
  window.history.replaceState(null, '', '/')
  localStorage.clear()

  vi.spyOn(mockServer, 'fetchTransactions').mockResolvedValue(baseResult)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useTransactions', () => {
  it('inicia en estado loading y luego carga los datos', async () => {
    const { result } = renderHook(() => useTransactions())

    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.data).toHaveLength(1)
    expect(result.current.total).toBe(1)
    expect(result.current.error).toBeNull()
  })

  it('estado de error cuando el server rechaza', async () => {
    vi.spyOn(mockServer, 'fetchTransactions').mockRejectedValue(new Error('Fallo de red'))

    const { result } = renderHook(() => useTransactions())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBe('Fallo de red')
    expect(result.current.data).toHaveLength(0)
  })

  it('retry limpia el error y vuelve a cargar', async () => {
    vi.spyOn(mockServer, 'fetchTransactions')
      .mockRejectedValueOnce(new Error('Error temporal'))
      .mockResolvedValueOnce(baseResult)

    const { result } = renderHook(() => useTransactions())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Error temporal')

    act(() => { result.current.retry() })

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeNull()
    expect(result.current.data).toHaveLength(1)
  })

  it('setFilters resetea la página a 1', async () => {
    vi.spyOn(mockServer, 'fetchTransactions').mockResolvedValue(
      makeResult({ total: 60, totalPages: 6, page: 3 })
    )

    const { result } = renderHook(() => useTransactions())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => { result.current.setPage(3) })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => { result.current.setFilters({ type: 'credit' }) })

    expect(result.current.page).toBe(1)
  })

  it('clearFilters limpia todos los filtros y vuelve a página 1', async () => {
    const { result } = renderHook(() => useTransactions())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => { result.current.setFilters({ type: 'debit', status: 'failed', currency: 'USD' }) })
    act(() => { result.current.clearFilters() })

    expect(result.current.filters).toEqual({})
    expect(result.current.page).toBe(1)
  })

  it('setPageSize cambia el tamaño y resetea a página 1', async () => {
    const { result } = renderHook(() => useTransactions())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => { result.current.setPageSize(25) })

    expect(result.current.pageSize).toBe(25)
    expect(result.current.page).toBe(1)
  })

  it('pageSize se persiste en localStorage', async () => {
    const { result } = renderHook(() => useTransactions())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => { result.current.setPageSize(50) })

    await waitFor(() => expect(localStorage.getItem('pageSize')).toBe('50'))
  })

  it('los filtros se sincronizan con la URL', async () => {
    const { result } = renderHook(() => useTransactions())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => { result.current.setFilters({ type: 'credit', currency: 'BTC' }) })

    await waitFor(() => {
      const params = new URLSearchParams(window.location.search)
      expect(params.get('type')).toBe('credit')
      expect(params.get('currency')).toBe('BTC')
    })
  })

  it('lee filtros iniciales desde la URL', async () => {
    window.history.replaceState(null, '', '/?type=debit&status=pending')

    const { result } = renderHook(() => useTransactions())

    expect(result.current.filters.type).toBe('debit')
    expect(result.current.filters.status).toBe('pending')
  })

  it('lee pageSize inicial desde localStorage', () => {
    localStorage.setItem('pageSize', '25')

    const { result } = renderHook(() => useTransactions())

    expect(result.current.pageSize).toBe(25)
  })
})
