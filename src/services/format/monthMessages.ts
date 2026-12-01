import type { MonthReport } from '../calculations/monthReport'
import { formatCurrency } from './currency'

const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  return monthFormatter.format(new Date(Date.UTC(year, monthNumber - 1, 1)))
}

export function formatShortMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const name = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, monthNumber - 1, 1)))
    .replace('.', '')
  return `${name}/${String(year).slice(2)}`
}

export function describeMonthComparison(first: MonthReport, second: MonthReport): string {
  if (first.month === second.month) return 'Escolha dois meses diferentes para comparar.'

  const missingCosts =
    first.summary.unknownCostSkus.length > 0 || second.summary.unknownCostSkus.length > 0
  const before = missingCosts ? first.summary.revenue : first.summary.profit
  const after = missingCosts ? second.summary.revenue : second.summary.profit
  const verb = missingCosts ? 'vendeu' : 'lucrou'
  const difference = after - before

  const sentence =
    difference === 0
      ? `Você ${verb} o mesmo valor em ${formatMonth(second.month)} e em ${formatMonth(first.month)}.`
      : `Em ${formatMonth(second.month)} você ${verb} ${formatCurrency(Math.abs(difference))} ${
          difference > 0 ? 'a mais' : 'a menos'
        } do que em ${formatMonth(first.month)}.`

  return missingCosts ? `${sentence} Informe os custos para comparar o lucro.` : sentence
}
