import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import { addMonths, buildMonthlySeries } from './monthlySeries'
import type { CostContext } from './profit'

const context: CostContext = {
  products: [{ sku: 'A', name: 'A', unitCost: 1000 }],
  extraCosts: [],
  feeSettings: [],
}

const sale = (id: string, createdDate: string, total: number, sku = 'A'): Order => ({
  id,
  createdDate,
  status: 'completed',
  items: [{ sku, name: sku, quantity: 1, total }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
})

describe('addMonths', () => {
  it('atravessa a virada do ano', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2026-01', -1)).toBe('2025-12')
    expect(addMonths('2026-11', -11)).toBe('2025-12')
  })
})

describe('buildMonthlySeries', () => {
  it('traz cada mês em ordem, inclusive os sem venda no meio', () => {
    const series = buildMonthlySeries([sale('1', '2026-09-10', 3000), sale('2', '2026-11-02', 800)], context)

    expect(series).toEqual([
      { month: '2026-09', orders: 1, revenue: 3000, profit: 2000 },
      { month: '2026-10', orders: 0, revenue: 0, profit: 0 },
      { month: '2026-11', orders: 1, revenue: 800, profit: -200 },
    ])
  })

  it('mostra só os últimos meses pedidos', () => {
    const series = buildMonthlySeries([sale('1', '2024-01-10', 3000), sale('2', '2026-11-02', 3000)], context)
    expect(series).toHaveLength(12)
    expect(series[0].month).toBe('2025-12')
  })

  it('não calcula lucro de mês com produto sem valor de compra', () => {
    const series = buildMonthlySeries([sale('1', '2026-11-02', 3000, 'SEM')], context)
    expect(series[0].profit).toBeNull()
    expect(series[0].revenue).toBe(3000)
  })

  it('sem vendas devolve lista vazia', () => {
    expect(buildMonthlySeries([], context)).toEqual([])
  })
})
