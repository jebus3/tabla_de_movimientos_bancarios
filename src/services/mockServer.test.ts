import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fetchTransactions } from './mockServer'

// Evitar el delay real en tests
vi.useFakeTimers()

beforeEach(() => {
  // Forzar que no haya error aleatorio en los tests
  vi.spyOn(Math, 'random').mockReturnValue(0.5)
})

afterEach(() => {
  vi.restoreAllMocks()
})

async function fetch(overrides: Parameters<typeof fetchTransactions>[0]) {
  const promise = fetchTransactions(overrides)
  vi.runAllTimers()
  return promise
}

describe('fetchTransactions', () => {
  it('retorna todos los registros sin filtros', async () => {
    const result = await fetch({ page: 1, pageSize: 10, filters: {} })
    expect(result.total).toBeGreaterThan(0)
    expect(result.data.length).toBeLessThanOrEqual(10)
    expect(result.page).toBe(1)
  })

  it('filtra por tipo credit', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { type: 'credit' } })
    expect(result.data.every(t => t.type === 'credit')).toBe(true)
  })

  it('filtra por tipo debit', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { type: 'debit' } })
    expect(result.data.every(t => t.type === 'debit')).toBe(true)
  })

  it('filtra por status completed', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { status: 'completed' } })
    expect(result.data.every(t => t.status === 'completed')).toBe(true)
  })

  it('filtra por status failed', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { status: 'failed' } })
    expect(result.data.every(t => t.status === 'failed')).toBe(true)
  })

  it('filtra por currency USD', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { currency: 'USD' } })
    expect(result.data.every(t => t.currency === 'USD')).toBe(true)
  })

  it('filtra por amountMin', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { amountMin: 5000 } })
    expect(result.data.every(t => t.amount >= 5000)).toBe(true)
  })

  it('filtra por amountMax', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { amountMax: 100 } })
    expect(result.data.every(t => t.amount <= 100)).toBe(true)
  })

  it('filtra por search en descripción', async () => {
    const result = await fetch({ page: 1, pageSize: 1000, filters: { search: 'nómina' } })
    expect(result.data.length).toBeGreaterThan(0)
    expect(result.data.every(t =>
      t.description.toLowerCase().includes('nómina') ||
      t.accountOrigin.toLowerCase().includes('nómina') ||
      t.accountDestination.toLowerCase().includes('nómina') ||
      t.id.toLowerCase().includes('nómina')
    )).toBe(true)
  })

  it('aplica paginación correctamente', async () => {
    const page1 = await fetch({ page: 1, pageSize: 10, filters: {} })
    const page2 = await fetch({ page: 2, pageSize: 10, filters: {} })
    const ids1 = page1.data.map(t => t.id)
    const ids2 = page2.data.map(t => t.id)
    expect(ids1.some(id => ids2.includes(id))).toBe(false)
  })

  it('calcula totalPages correctamente', async () => {
    const result = await fetch({ page: 1, pageSize: 10, filters: {} })
    expect(result.totalPages).toBe(Math.ceil(result.total / 10))
  })

  it('retorna página segura si se pide una página fuera de rango', async () => {
    const result = await fetch({ page: 9999, pageSize: 10, filters: {} })
    expect(result.page).toBeLessThanOrEqual(result.totalPages)
  })

  it('rechaza la promise cuando Math.random < 0.1', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.05)
    const promise = fetchTransactions({ page: 1, pageSize: 10, filters: {} })
    vi.runAllTimers()
    await expect(promise).rejects.toThrow()
  })
})
