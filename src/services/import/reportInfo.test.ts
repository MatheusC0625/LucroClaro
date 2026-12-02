import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import type { ReportInfo } from '../../types/report'
import {
  describeDataFreshness,
  describeReport,
  describeReportSummary,
  parseReportFileName,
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
