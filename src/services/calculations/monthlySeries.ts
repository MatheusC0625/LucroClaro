import type { Cents } from '../../types/money'
import type { Order } from '../../types/order'
import { listMonthsWithSales, type Month } from './monthReport'
import { filterOrdersByPeriod, getMonthPeriod } from './periods'
import { summarizeProfit, type CostContext } from './profit'

export interface MonthPoint {
  month: Month
  orders: number
  revenue: Cents
  profit: Cents | null
}

export function addMonths(month: Month, amount: number): Month {
  const [year, monthNumber] = month.split('-').map(Number)
  const total = year * 12 + (monthNumber - 1) + amount
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`
}

export function buildMonthlySeries(orders: Order[], context: CostContext, limit = 12): MonthPoint[] {
  const months = listMonthsWithSales(orders)
  if (months.length === 0) return []

  const latest = months[0]
  const earliest = months[months.length - 1]
  const windowStart = addMonths(latest, -(limit - 1))

  const series: MonthPoint[] = []
  for (let month = earliest > windowStart ? earliest : windowStart; month <= latest; month = addMonths(month, 1)) {
    const summary = summarizeProfit(filterOrdersByPeriod(orders, getMonthPeriod(`${month}-01`)), context)
    series.push({
      month,
      orders: summary.orderCount,
      revenue: summary.revenue,
      profit: summary.unknownCostSkus.length > 0 ? null : summary.profit,
    })
  }
  return series
}
