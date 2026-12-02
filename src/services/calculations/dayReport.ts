import type { Cents } from '../../types/money'
import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import { addDays } from '../format/date'
import { filterOrdersByPeriod, getDayPeriod } from './periods'
import { summarizeProfit, type CostContext, type ProfitSummary } from './profit'
import { summarizeByProduct, type ProductSummary } from './ranking'

export interface DayReport {
  day: ISODate
  summary: ProfitSummary
  products: ProductSummary[]
}

export interface PeriodPoint {
  id: string
  orders: number
  revenue: Cents
  profit: Cents | null
}

export function listDaysWithSales(orders: Order[]): ISODate[] {
  const days = new Set(orders.filter((order) => order.status === 'completed').map((order) => order.createdDate))
  return [...days].sort().reverse()
}

export function buildDayReport(orders: Order[], context: CostContext, day: ISODate): DayReport {
  const inDay = filterOrdersByPeriod(orders, getDayPeriod(day)).filter((order) => order.status === 'completed')

  return {
    day,
    summary: summarizeProfit(inDay, context),
    products: summarizeByProduct(inDay, context).sort(
      (a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue,
    ),
  }
}

export function buildDailySeries(orders: Order[], context: CostContext, lastDay: ISODate, count = 14): PeriodPoint[] {
  return Array.from({ length: count }, (_, index) => {
    const day = addDays(lastDay, index - (count - 1))
    const { summary } = buildDayReport(orders, context, day)
    return {
      id: day,
      orders: summary.orderCount,
      revenue: summary.revenue,
      profit: summary.unknownCostSkus.length > 0 ? null : summary.profit,
    }
  })
}
