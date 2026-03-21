import { describe, it, expect } from 'vitest'
import { formatCurrency } from './formatCurrency'

describe('formatCurrency', () => {
  describe('USD', () => {
    it('formatea con símbolo y 2 decimales', () => {
      expect(formatCurrency(1234.5, 'USD')).toBe('$1,234.50')
    })

    it('formatea cantidad entera con 2 decimales', () => {
      expect(formatCurrency(100, 'USD')).toBe('$100.00')
    })
  })

  describe('EUR', () => {
    it('formatea con símbolo EUR y 2 decimales', () => {
      const result = formatCurrency(1234.5, 'EUR')
      expect(result).toContain('1,234.50')
      expect(result).toContain('€')
    })
  })

  describe('CLP', () => {
    it('formatea sin decimales', () => {
      const result = formatCurrency(150000, 'CLP')
      expect(result).not.toMatch(/[.,]\d{2}$/)
      expect(result).toContain('150')
    })

    it('no incluye decimales en montos con centavos', () => {
      const result = formatCurrency(150000.99, 'CLP')
      expect(result).not.toContain('.99')
    })
  })

  describe('BTC', () => {
    it('formatea con símbolo ₿ y 8 decimales', () => {
      expect(formatCurrency(0.00123456, 'BTC')).toBe('₿0.00123456')
    })

    it('rellena con ceros hasta 8 decimales', () => {
      expect(formatCurrency(1, 'BTC')).toBe('₿1.00000000')
    })

    it('formatea cantidad cero', () => {
      expect(formatCurrency(0, 'BTC')).toBe('₿0.00000000')
    })
  })
})
