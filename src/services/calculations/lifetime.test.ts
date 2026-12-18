import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import { buildLifetimeReport } from './lifetime'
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

describe('buildLifetimeReport', () => {
  it('sem pedidos não há relatório', () => {
    expect(buildLifetimeReport([], context)).toBeNull()
    expect(buildLifetimeReport([sale('1', '2026-10-01', 3000, 'A', 'cancelled')], context)).toBeNull()
  })

  it('soma tudo desde o primeiro pedido e lista os meses, do mais novo para o mais antigo', () => {
    const orders = [sale('1', '2026-09-10', 3000), sale('2', '2026-11-02', 800), sale('3', '2026-11-20', 5000)]

    const report = buildLifetimeReport(orders, context)

    expect(report?.firstDay).toBe('2026-09-10')
    expect(report?.lastDay).toBe('2026-11-20')
    expect(report?.summary).toMatchObject({ orderCount: 3, revenue: 8800, profit: 5800 })
    expect(report?.months.map((month) => month.month)).toEqual(['2026-11', '2026-10', '2026-09'])
  })

  it('avisa os meses sem pedido no meio', () => {
    const report = buildLifetimeReport([sale('1', '2026-06-10', 3000), sale('2', '2026-09-02', 3000)], context)

    expect(report?.missingMonths).toEqual(['2026-08', '2026-07'])
  })

  it('ignora pedido cancelado e traz todos os meses, mesmo os de mais de um ano atrás', () => {
    const orders = [sale('1', '2024-01-10', 3000), sale('2', '2026-11-02', 3000), sale('3', '2026-11-03', 9000, 'A', 'cancelled')]

    const report = buildLifetimeReport(orders, context)

    expect(report?.summary.orderCount).toBe(2)
    expect(report?.firstDay).toBe('2024-01-10')
    expect(report?.months).toHaveLength(35)
  })

  it('aponta o melhor mês só quando há mais de um mês para comparar', () => {
    const orders = [sale('1', '2026-09-10', 3000), sale('2', '2026-11-02', 9000)]

    expect(buildLifetimeReport(orders, context)?.bestMonth).toBe('2026-11')
    expect(buildLifetimeReport([sale('1', '2026-09-10', 3000)], context)?.bestMonth).toBeNull()
  })

  it('com produto sem valor de compra o lucro fica pendente', () => {
    const report = buildLifetimeReport([sale('1', '2026-11-02', 3000, 'SEM')], context)

    expect(report?.summary.unknownCostSkus).toEqual(['SEM'])
    expect(report?.months[0].profit).toBeNull()
  })
})
