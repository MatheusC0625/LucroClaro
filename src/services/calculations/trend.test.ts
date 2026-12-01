import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import type { CostContext } from './profit'
import { buildTrend } from './trend'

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

const orders = [
  sale('1', '2026-10-02', 3000),
  sale('2', '2026-10-20', 4000),
  sale('3', '2026-11-01', 5000),
  sale('4', '2026-11-03', 2000),
]

describe('buildTrend', () => {
  it('acumula os valores dia a dia', () => {
    const trend = buildTrend(orders, context, '2026-11', '2026-10', '2026-12-15')

    expect(trend.points[0].current).toEqual({ revenue: 5000, profit: 4000, orders: 1, units: 1, fees: 0 })
    expect(trend.points[2].current?.revenue).toBe(7000)
    expect(trend.total.revenue).toBe(7000)
    expect(trend.baseTotal?.revenue).toBe(7000)
  })

  it('em mês em andamento compara com o mesmo período', () => {
    const trend = buildTrend(orders, context, '2026-11', '2026-10', '2026-11-05')

    expect(trend.total.revenue).toBe(7000)
    expect(trend.baseTotal?.revenue).toBe(3000)
    expect(trend.points[4].current).not.toBeNull()
    expect(trend.points[5].current).toBeNull()
    expect(trend.points[19].base?.revenue).toBe(7000)
  })

  it('cobre os dias do mês mais longo', () => {
    const trend = buildTrend(orders, context, '2026-11', '2026-10', '2026-12-15')

    expect(trend.points).toHaveLength(31)
    expect(trend.points[30].date).toBeNull()
    expect(trend.points[30].current).toBeNull()
    expect(trend.points[30].baseDate).toBe('2026-10-31')
  })

  it('funciona sem mês de comparação', () => {
    const trend = buildTrend(orders, context, '2026-11', null, '2026-12-15')

    expect(trend.baseTotal).toBeNull()
    expect(trend.points[0].base).toBeNull()
  })

  it('avisa quando falta o valor de compra', () => {
    const trend = buildTrend([sale('1', '2026-11-02', 3000, 'SEM')], context, '2026-11', null, '2026-12-15')

    expect(trend.profitKnown).toBe(false)
  })
})
