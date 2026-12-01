import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import { buildMonthReport, describeIncompleteMonth, listMonthsWithSales, pickDefaultMonths } from './monthReport'
import type { CostContext } from './profit'

const context: CostContext = {
  products: [{ sku: 'A', name: 'A', unitCost: 1000 }],
  extraCosts: [],
  feeSettings: [],
}

const sale = (id: string, createdDate: string, total: number, status: Order['status'] = 'completed'): Order => ({
  id,
  createdDate,
  status,
  items: [{ sku: 'A', name: 'A', quantity: 1, total }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
})

const orders = [
  sale('1', '2026-11-02', 3000),
  sale('2', '2026-11-05', 4000),
  sale('3', '2026-11-05', 2000),
  sale('4', '2026-11-20', 9000),
  sale('5', '2026-11-25', 3000),
  sale('6', '2026-11-25', 5000),
  sale('7', '2026-10-10', 5000),
  sale('8', '2026-09-01', 5000, 'cancelled'),
]

describe('listMonthsWithSales', () => {
  it('lista os meses com vendas concluídas, do mais novo para o mais antigo', () => {
    expect(listMonthsWithSales(orders)).toEqual(['2026-11', '2026-10'])
  })
})

describe('pickDefaultMonths', () => {
  it('compara os dois últimos meses já encerrados, com o mais antigo primeiro', () => {
    expect(pickDefaultMonths(['2026-12', '2026-11', '2026-10'], '2026-12-01')).toEqual(['2026-10', '2026-11'])
  })

  it('usa o mês atual quando não há dois meses encerrados', () => {
    expect(pickDefaultMonths(['2026-12', '2026-11'], '2026-12-01')).toEqual(['2026-11', '2026-12'])
  })

  it('repete o mês quando só há um, e devolve null sem vendas', () => {
    expect(pickDefaultMonths(['2026-11'], '2026-12-01')).toEqual(['2026-11', '2026-11'])
    expect(pickDefaultMonths([], '2026-12-01')).toBeNull()
  })
})

describe('buildMonthReport', () => {
  const report = buildMonthReport(orders, context, '2026-11')

  it('soma pedidos, vendas, lucro e média por pedido', () => {
    expect(report.summary.orderCount).toBe(6)
    expect(report.summary.revenue).toBe(26000)
    expect(report.summary.profit).toBe(20000)
    expect(report.averageOrder).toBe(4333)
    expect(report.daysWithSales).toBe(4)
  })

  it('mostra os 3 dias de pico: mais pedidos, e no empate quem vendeu mais', () => {
    expect(report.peakDays.map((d) => [d.date, d.orders, d.revenue])).toEqual([
      ['2026-11-25', 2, 8000],
      ['2026-11-05', 2, 6000],
      ['2026-11-20', 1, 9000],
    ])
  })

  it('traz todos os dias do mês, mesmo os sem venda', () => {
    expect(report.daily).toHaveLength(30)
    expect(report.daily[0]).toEqual({ date: '2026-11-01', orders: 0, revenue: 0 })
  })

  it('um mês sem vendas fica zerado', () => {
    const empty = buildMonthReport(orders, context, '2026-02')
    expect(empty.daily).toHaveLength(28)
    expect(empty.peakDays).toEqual([])
    expect(empty.averageOrder).toBeNull()
  })
})

describe('describeIncompleteMonth', () => {
  it('avisa do mês em andamento', () => {
    expect(describeIncompleteMonth('2026-12', '2026-12-01', false)).toContain('em andamento')
  })

  it('avisa que o mês recém-encerrado pode estar sem pagamentos', () => {
    expect(describeIncompleteMonth('2026-11', '2026-12-01', true)).toContain('já pagos')
    expect(describeIncompleteMonth('2026-11', '2026-12-25', true)).toBeNull()
    expect(describeIncompleteMonth('2026-11', '2026-12-01', false)).toBeNull()
  })

  it('não avisa em meses antigos', () => {
    expect(describeIncompleteMonth('2026-09', '2026-12-01', true)).toBeNull()
  })
})
