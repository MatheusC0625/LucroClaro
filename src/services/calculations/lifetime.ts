import type { Cents } from '../../types/money'
import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import { listDaysWithSales } from './dayReport'
import type { Month } from './monthReport'
import { buildMonthlySeries, type MonthPoint } from './monthlySeries'
import { filterOrdersByPeriod } from './periods'
import { summarizeProfit, type CostContext, type ProfitSummary } from './profit'

export interface LifetimeReport {
  firstDay: ISODate
  lastDay: ISODate
  summary: ProfitSummary
  months: MonthPoint[]
  missingMonths: Month[]
  bestMonth: Month | null
}

const ALL_MONTHS = 1200

export function buildLifetimeReport(orders: Order[], context: CostContext): LifetimeReport | null {
  const days = listDaysWithSales(orders)
  if (days.length === 0) return null

  const lastDay = days[0]
  const firstDay = days[days.length - 1]
  const summary = summarizeProfit(filterOrdersByPeriod(orders, { start: firstDay, end: lastDay }), context)
  const months = buildMonthlySeries(orders, context, ALL_MONTHS).reverse()

  let best: { month: Month; profit: Cents } | null = null
  for (const point of months) {
    if (point.orders > 0 && point.profit !== null && (best === null || point.profit > best.profit)) {
      best = { month: point.month, profit: point.profit }
    }
  }

  return {
    firstDay,
    lastDay,
    summary,
    months,
    missingMonths: months.filter((point) => point.orders === 0).map((point) => point.month),
    bestMonth: months.filter((point) => point.orders > 0 && point.profit !== null).length > 1 ? (best?.month ?? null) : null,
  }
}
