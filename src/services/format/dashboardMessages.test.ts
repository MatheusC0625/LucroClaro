import { describe, expect, it } from 'vitest'
import type { MonthReport } from '../calculations/monthReport'
import { formatCurrency } from './currency'
import { describeMonthOverview, type MonthOverview } from './dashboardMessages'

const report = (profit: number, extra: Partial<MonthReport['summary']> = {}) =>
  ({
    month: '2026-11',
    summary: {
      orderCount: 3,
      revenue: 10000,
      platformFees: 3000,
      shippingCost: 0,
      profit,
      unknownCostSkus: [],
      ...extra,
    },
  }) as unknown as MonthReport

const october = { profit: 5000, label: 'em outubro de 2026' }

const sentence = ({ before, amount, after }: MonthOverview) =>
  `${before}${amount === null ? '' : formatCurrency(amount)}${after}`

describe('describeMonthOverview', () => {
  it('compara o lucro com o período indicado', () => {
    expect(sentence(describeMonthOverview(report(8000), october))).toBe(
      'Em novembro de 2026 você lucrou R$ 80,00, R$ 30,00 a mais do que em outubro de 2026.',
    )
    expect(sentence(describeMonthOverview(report(2000), october))).toContain('R$ 30,00 a menos')
    expect(sentence(describeMonthOverview(report(5000), october))).toContain('o mesmo que em outubro')
  })

  it('separa o valor principal para poder animá-lo', () => {
    expect(describeMonthOverview(report(8000), null)).toEqual({
      before: 'Em novembro de 2026 você lucrou ',
      amount: 8000,
      after: '.',
    })
  })

  it('fala em prejuízo com o valor sem sinal', () => {
    const overview = describeMonthOverview(report(-1500), october)
    expect(overview.amount).toBe(1500)
    expect(sentence(overview)).toBe('Em novembro de 2026 você teve prejuízo de R$ 15,00.')
  })

  it('pede o valor de compra antes de falar em lucro', () => {
    expect(sentence(describeMonthOverview(report(8000, { unknownCostSkus: ['A', 'B'] }), null))).toBe(
      'Em novembro de 2026, depois das taxas da Shopee, sobraram R$ 70,00. Informe o valor de compra dos 2 produtos abaixo para ver o lucro.',
    )
  })

  it('trata mês sem vendas', () => {
    const overview = describeMonthOverview(report(0, { orderCount: 0 }), null)
    expect(overview.amount).toBeNull()
    expect(sentence(overview)).toBe('Não há vendas em novembro de 2026.')
  })
})
