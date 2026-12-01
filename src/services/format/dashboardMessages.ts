import type { Cents } from '../../types/money'
import type { MonthReport } from '../calculations/monthReport'
import { formatCurrency } from './currency'
import { formatMonth } from './monthMessages'

export interface ProfitComparison {
  profit: Cents
  label: string
}

export interface MonthOverview {
  before: string
  amount: Cents | null
  after: string
}

export function describeMonthOverview(
  report: MonthReport,
  comparison: ProfitComparison | null,
): MonthOverview {
  const month = formatMonth(report.month)
  const { summary } = report

  if (summary.orderCount === 0) {
    return { before: `Não há vendas em ${month}.`, amount: null, after: '' }
  }

  const missing = summary.unknownCostSkus.length
  if (missing > 0) {
    const products = missing === 1 ? 'do produto' : `dos ${missing} produtos`
    return {
      before: `Em ${month}, depois das taxas da Shopee, sobraram `,
      amount: summary.revenue - summary.platformFees - summary.shippingCost,
      after: `. Informe o valor de compra ${products} abaixo para ver o lucro.`,
    }
  }

  if (summary.profit < 0) {
    return { before: `Em ${month} você teve prejuízo de `, amount: -summary.profit, after: '.' }
  }

  const before = `Em ${month} você lucrou `
  if (!comparison) return { before, amount: summary.profit, after: '.' }

  const difference = summary.profit - comparison.profit
  const after =
    difference === 0
      ? `, o mesmo que ${comparison.label}.`
      : `, ${formatCurrency(Math.abs(difference))} ${difference > 0 ? 'a mais' : 'a menos'} do que ${comparison.label}.`

  return { before, amount: summary.profit, after }
}
