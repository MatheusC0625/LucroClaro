import { describe, expect, it } from 'vitest'
import type { ProfitSummary } from '../calculations/profit'
import { describeReportHeadline } from './reportMessages'

const summary = (overrides: Partial<ProfitSummary>) =>
  ({
    orderCount: 3,
    revenue: 10000,
    platformFees: 3000,
    shippingCost: 0,
    profit: 2500,
    unknownCostSkus: [],
    ...overrides,
  }) as ProfitSummary

describe('describeReportHeadline', () => {
  it('mostra o lucro quando todos os custos foram informados', () => {
    expect(describeReportHeadline(summary({}))).toBe('Você lucrou R$ 25,00.')
  })

  it('fala em prejuízo quando o lucro é negativo', () => {
    expect(describeReportHeadline(summary({ profit: -500 }))).toBe('Você teve prejuízo de R$ 5,00.')
  })

  it('não anuncia lucro enquanto faltar custo', () => {
    expect(describeReportHeadline(summary({ unknownCostSkus: ['A', 'B'] }))).toBe(
      'Depois das taxas da Shopee, sobraram R$ 70,00. Informe o custo dos 2 produtos abaixo para ver o seu lucro.',
    )
    expect(describeReportHeadline(summary({ unknownCostSkus: ['A'] }))).toContain('o custo do produto abaixo')
  })

  it('trata relatório sem vendas', () => {
    expect(describeReportHeadline(summary({ orderCount: 0 }))).toBe('Não há vendas concluídas para analisar.')
  })
})
