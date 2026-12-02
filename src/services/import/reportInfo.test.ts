import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import type { ReportInfo } from '../../types/report'
import {
  describeDataFreshness,
  describeReport,
  describeReportSummary,
  isDailyReport,
  parseReportFileName,
  pickDefaultView,
} from './reportInfo'

const order = (id: string, createdDate: string): Order => ({
  id,
  createdDate,
  status: 'completed',
  items: [{ sku: 'A', name: 'A', quantity: 1, total: 1000 }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
})

describe('parseReportFileName', () => {
  it('reconhece o relatório Minha Renda e o período', () => {
    expect(parseReportFileName('Income.lançado.br.20260901_20261201.xlsx')).toEqual({
      kind: 'income',
      scope: null,
      start: '2026-09-01',
      end: '2026-12-01',
    })
  })

  it('reconhece o relatório de Pedidos e a aba da Shopee', () => {
    expect(parseReportFileName('Order.toship.20261102_20261202.xlsx')).toEqual({
      kind: 'orders',
      scope: 'a enviar',
      start: '2026-11-02',
      end: '2026-12-02',
    })
    expect(parseReportFileName('Order.all.20261201_20261201 (1).xlsx').scope).toBe('todos os pedidos')
  })

  it('não inventa nada quando o nome foi trocado', () => {
    expect(parseReportFileName('vendas.xlsx')).toEqual({ kind: null, scope: null, start: null, end: null })
  })
})

describe('describeReport', () => {
  const today = '2026-12-02'

  it('usa o período do nome do arquivo e classifica como mensal', () => {
    const info = describeReport({
      fileName: 'Order.toship.20261102_20261202.xlsx',
      mapping: {},
      orders: [order('A', '2026-12-02'), order('B', '2026-12-02')],
      today,
    })

    expect(info).toMatchObject({ kind: 'orders', span: 'month', firstOrderDate: '2026-12-02', orderCount: 2 })
  })

  it('classifica como do dia quando o período é de um dia só', () => {
    const info = describeReport({
      fileName: 'Order.all.20261202_20261202.xlsx',
      mapping: {},
      orders: [order('A', '2026-12-02')],
      today,
    })

    expect(info?.span).toBe('day')
  })

  it('sem nome reconhecido, usa as datas dos pedidos e o tipo das colunas', () => {
    const info = describeReport({
      fileName: 'vendas.xlsx',
      mapping: { netAmount: 5 },
      orders: [order('A', '2026-11-03'), order('B', '2026-11-20')],
      today,
    })

    expect(info).toMatchObject({ kind: 'income', start: '2026-11-03', end: '2026-11-20', span: 'period' })
  })

  it('não descreve arquivo sem pedidos', () => {
    expect(describeReport({ fileName: 'x.xlsx', mapping: {}, orders: [], today })).toBeNull()
  })
})

describe('textos', () => {
  const info: ReportInfo = {
    kind: 'orders',
    scope: 'a enviar',
    start: '2026-11-02',
    end: '2026-12-02',
    span: 'month',
    orderCount: 4,
    firstOrderDate: '2026-12-02',
    lastOrderDate: '2026-12-02',
    importedOn: '2026-12-02',
  }

  it('resume o relatório importado', () => {
    expect(describeReportSummary(info)).toBe(
      'Relatório de Pedidos (a enviar) mensal, 02/11/2026 a 02/12/2026: 4 pedidos, todos de 02/12/2026.',
    )
  })

  it('mostra até quando vão os dados de cada relatório', () => {
    expect(describeDataFreshness({ orders: info })).toBe('Relatórios importados: Pedidos (a enviar): 02/11/2026 a 02/12/2026.')
    expect(describeDataFreshness({})).toBeNull()
  })
})

describe('visão do dia ou do mês', () => {
  const base: ReportInfo = {
    kind: 'orders',
    scope: 'a enviar',
    start: '2026-11-02',
    end: '2026-12-02',
    span: 'month',
    orderCount: 4,
    firstOrderDate: '2026-12-02',
    lastOrderDate: '2026-12-02',
    importedOn: '2026-12-02',
    importedAt: 200,
  }
  const income: ReportInfo = {
    ...base,
    kind: 'income',
    scope: null,
    firstOrderDate: '2026-09-02',
    lastOrderDate: '2026-11-30',
    importedAt: 100,
  }

  it('relatório de pedidos com vendas de um dia só é do dia, mesmo com período grande no nome', () => {
    expect(isDailyReport(base)).toBe(true)
    expect(isDailyReport({ ...base, firstOrderDate: '2026-12-01' })).toBe(false)
  })

  it('relatório Minha Renda só é do dia se o período for de um dia', () => {
    expect(isDailyReport(income)).toBe(false)
    expect(isDailyReport({ ...income, span: 'day' })).toBe(true)
  })

  it('abre na visão do último relatório importado', () => {
    expect(pickDefaultView({ income, orders: base })).toBe('day')
    expect(pickDefaultView({ income: { ...income, importedAt: 300 }, orders: base })).toBe('month')
  })

  it('sem relatórios, mostra o mês', () => {
    expect(pickDefaultView({})).toBe('month')
  })
})
