import type { Transaction, Currency, TransactionType, TransactionStatus } from '../types'

const currencies: Currency[] = ['USD', 'EUR', 'CLP', 'BTC']
const types: TransactionType[] = ['credit', 'debit']
const statuses: TransactionStatus[] = ['completed', 'pending', 'failed']

const descriptions = [
  'Transferencia entre cuentas',
  'Pago de servicios',
  'Comisión bancaria',
  'Retiro ATM',
  'Depósito nómina',
  'Pago tarjeta de crédito',
  'Transferencia internacional',
  'Pago de arriendo',
  'Compra en línea',
  'Devolución de fondos',
  'Pago de impuestos',
  'Abono automático',
  'Cargo por mantenimiento',
  'Pago de seguro',
  'Transferencia programada',
]

const originAccounts = [
  'CL-001-2024', 'CL-002-2024', 'CL-003-2024',
  'US-442-BNK', 'US-881-BNK', 'US-123-BNK',
  'EU-554-2024', 'EU-771-2024',
  'AR-009-BNK', 'MX-334-BNK',
]

const destAccounts = [
  'CL-100-2024', 'CL-200-2024', 'CL-300-2024',
  'US-999-BNK', 'US-777-BNK', 'US-555-BNK',
  'EU-110-2024', 'EU-220-2024',
  'AR-400-BNK', 'MX-500-BNK',
]

// Seeded pseudo-random para reproducibilidad
function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)]
}

function randomAmount(currency: Currency, rand: () => number): number {
  if (currency === 'BTC') return Math.round(rand() * 100000000) / 100000000
  if (currency === 'CLP') return Math.round((rand() * 5000000 + 1000) / 100) * 100
  return Math.round((rand() * 10000 + 10) * 100) / 100
}

function randomDate(rand: () => number): string {
  const start = new Date('2024-01-01').getTime()
  const end = new Date('2024-12-31').getTime()
  const d = new Date(start + rand() * (end - start))
  return d.toISOString()
}

const rand = seededRandom(42)

export const transactions: Transaction[] = Array.from({ length: 220 }, (_, i) => {
  const currency = pick(currencies, rand)
  return {
    id: `TXN-${String(i + 1).padStart(5, '0')}`,
    date: randomDate(rand),
    description: pick(descriptions, rand),
    type: pick(types, rand),
    status: pick(statuses, rand),
    amount: randomAmount(currency, rand),
    currency,
    accountOrigin: pick(originAccounts, rand),
    accountDestination: pick(destAccounts, rand),
  }
})
