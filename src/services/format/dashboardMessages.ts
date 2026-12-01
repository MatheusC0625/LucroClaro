import type { Cents } from '../../types/money'
import { formatCurrency } from './currency'

export interface ProfitComparison {
  profit: Cents
  label: string
}

export function describeMargin(margin: number): string {
  const perHundred = formatCurrency(Math.round(Math.abs(margin) * 10000))
  return `De cada R$ 100,00 vendidos, ${margin < 0 ? 'você perdeu' : 'sobraram'} ${perHundred}.`
}

export function describeProfitChange(profit: Cents, comparison: ProfitComparison | null): string {
  if (!comparison) return 'Sem outro mês para comparar o lucro.'

  const difference = profit - comparison.profit
  if (difference === 0) return `O mesmo lucro que ${comparison.label}.`

  return `${formatCurrency(Math.abs(difference))} ${difference > 0 ? 'a mais' : 'a menos'} do que ${comparison.label}.`
}
