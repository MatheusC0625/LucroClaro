import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import { buildDailySeries, buildDayReport, listDaysWithSales } from './dayReport'
import type { CostContext } from './profit'

const context: CostContext = {
  products: [{ sku: 'A', name: 'A', unitCost: 1000 }],
  extraCosts: [],
  feeSettings: [],
}

const sale = (id: string, createdDate: string, total: number, sku = 'A', status: Order['status'] = 'completed'): Order => ({
  id,
  createdDate,
  status,
  items: [{ sku, name: sku, quantity: 1, total }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
})

const orders = [
  sale('1', '2026-11-30', 3000),
  sale('2', '2026-12-02', 5000),
  sale('3', '2026-12-02', 2000),
  sale('4', '2026-12-02', 9000, 'A', 'cancelled'),
]

describe('listDaysWithSales', () => {
  it('lista os dias com venda, do mais recente ao mais antigo, sem contar cancelados', () => {
    expect(listDaysWithSales(orders)).toEqual(['2026-12-02', '2026-11-30'])
  })
})

describe('buildDayReport', () => {
  it('soma só os pedidos do dia', () => {
    const report = buildDayReport(orders, context, '2026-12-02')

    expect(report.summary).toMatchObject({ orderCount: 2, revenue: 7000, profit: 5000 })
    expect(report.products.map((product) => product.sku)).toEqual(['A'])
  })

  it('devolve um dia sem vendas zerado', () => {
    expect(buildDayReport(orders, context, '2026-12-01').summary.orderCount).toBe(0)
  })
})

describe('buildDailySeries', () => {
  const series = buildDailySeries(orders, context, '2026-12-02', 4)

  it('traz os últimos dias terminando no dia pedido, inclusive os sem venda', () => {
    expect(series.map((point) => point.id)).toEqual(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'])
    expect(series.map((point) => point.orders)).toEqual([0, 1, 0, 2])
  })

  it('não calcula lucro de dia com produto sem valor de compra', () => {
    const point = buildDailySeries([sale('9', '2026-12-02', 1000, 'SEM')], context, '2026-12-02', 1)[0]

    expect(point.profit).toBeNull()
    expect(point.revenue).toBe(1000)
  })
})
