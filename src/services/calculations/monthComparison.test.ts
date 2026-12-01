import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import { isTooEarlyToCompare, summarizeComparisonMonth } from './monthComparison'
import type { CostContext } from './profit'

const context: CostContext = {
  products: [{ sku: 'A', name: 'A', unitCost: 1000 }],
  extraCosts: [],
  feeSettings: [],
}

const sale = (id: string, createdDate: string, total: number): Order => ({
  id,
  createdDate,
  status: 'completed',
  items: [{ sku: 'A', name: 'A', quantity: 1, total }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
})

const orders = [sale('1', '2026-02-02', 3000), sale('2', '2026-02-28', 4000), sale('3', '2026-03-01', 9000)]

describe('isTooEarlyToCompare', () => {
  it('segura a comparação nos primeiros dias do mês em andamento', () => {
    expect(isTooEarlyToCompare('2026-12', '2026-12-01')).toBe(true)
    expect(isTooEarlyToCompare('2026-12', '2026-12-04')).toBe(true)
    expect(isTooEarlyToCompare('2026-12', '2026-12-05')).toBe(false)
  })

  it('compara sempre os meses já terminados', () => {
    expect(isTooEarlyToCompare('2026-11', '2026-12-01')).toBe(false)
  })
})

describe('summarizeComparisonMonth', () => {
  it('usa o mês inteiro quando o mês escolhido já terminou', () => {
    expect(summarizeComparisonMonth(orders, context, '2026-03', '2026-02', '2026-05-10').revenue).toBe(7000)
  })

  it('usa o mesmo período quando o mês escolhido está em andamento', () => {
    expect(summarizeComparisonMonth(orders, context, '2026-03', '2026-02', '2026-03-05').revenue).toBe(3000)
  })

  it('para no último dia quando o mês comparado é mais curto', () => {
    expect(summarizeComparisonMonth(orders, context, '2026-03', '2026-02', '2026-03-31').revenue).toBe(7000)
  })
})
