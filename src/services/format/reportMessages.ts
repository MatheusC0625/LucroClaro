import type { ProfitSummary } from '../calculations/profit'
import { formatCurrency } from './currency'

export function describeReportHeadline(summary: ProfitSummary): string {
  if (summary.orderCount === 0) return 'Não há vendas concluídas para analisar.'

  const missing = summary.unknownCostSkus.length
  if (missing > 0) {
    const afterFees = summary.revenue - summary.platformFees - summary.shippingCost
    const products = missing === 1 ? 'do produto' : `dos ${missing} produtos`
    return `Depois das taxas da Shopee, sobraram ${formatCurrency(afterFees)}. Informe o custo ${products} abaixo para ver o seu lucro.`
  }

  return summary.profit >= 0
    ? `Você lucrou ${formatCurrency(summary.profit)}.`
    : `Você teve prejuízo de ${formatCurrency(-summary.profit)}.`
}
