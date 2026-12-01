import type { Cents } from '../../types/money'
import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import { addDays, daysBetween, lastDayOfMonth } from '../format/date'
import { filterOrdersByPeriod, getMonthPeriod } from './periods'
import { summarizeProfit, type CostContext, type ProfitSummary } from './profit'
import { summarizeByProduct, type ProductSummary } from './ranking'

export type Month = string

export interface DaySales {
  date: ISODate
  orders: number
  revenue: Cents
}

export interface MonthReport {
  month: Month
  summary: ProfitSummary
  averageOrder: Cents | null
  daysWithSales: number
  daily: DaySales[]
  peakDays: DaySales[]
  products: ProductSummary[]
}

const PEAK_DAYS = 3
const PAYMENT_DELAY_DAYS = 21

export function listMonthsWithSales(orders: Order[]): Month[] {
  const months = new Set(
    orders.filter((order) => order.status === 'completed').map((order) => order.createdDate.slice(0, 7)),
  )
  return [...months].sort().reverse()
}

export function pickDefaultMonths(months: Month[], today: ISODate): [Month, Month] | null {
  if (months.length === 0) return null
  const finished = months.filter((month) => month < today.slice(0, 7))
  const pool = finished.length >= 2 ? finished : months
  return [pool[1] ?? pool[0], pool[0]]
}

function listDays(month: Month): ISODate[] {
  const end = lastDayOfMonth(`${month}-01`)
  const days: ISODate[] = []
  for (let date = `${month}-01`; date <= end; date = addDays(date, 1)) days.push(date)
  return days
}

export function buildMonthReport(orders: Order[], context: CostContext, month: Month): MonthReport {
  const inMonth = filterOrdersByPeriod(orders, getMonthPeriod(`${month}-01`)).filter(
    (order) => order.status === 'completed',
  )
  const summary = summarizeProfit(inMonth, context)

  const daily: DaySales[] = listDays(month).map((date) => ({ date, orders: 0, revenue: 0 }))
  const byDate = new Map(daily.map((day) => [day.date, day]))
  for (const order of inMonth) {
    const day = byDate.get(order.createdDate)
    if (!day) continue
    day.orders += 1
    day.revenue += order.items.reduce((sum, item) => sum + item.total, 0)
  }

  const withSales = daily.filter((day) => day.orders > 0)
  const peakDays = [...withSales]
    .sort((a, b) => b.orders - a.orders || b.revenue - a.revenue || a.date.localeCompare(b.date))
    .slice(0, PEAK_DAYS)

  return {
    month,
    summary,
    averageOrder: summary.orderCount === 0 ? null : Math.round(summary.revenue / summary.orderCount),
    daysWithSales: withSales.length,
    daily,
    peakDays,
    products: summarizeByProduct(inMonth, context).sort(
      (a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue,
    ),
  }
}

export function describeIncompleteMonth(
  month: Month,
  today: ISODate,
  importedData: boolean,
): string | null {
  if (month === today.slice(0, 7)) return 'Mês ainda em andamento.'
  const daysSinceEnd = daysBetween(lastDayOfMonth(`${month}-01`), today)
  if (importedData && daysSinceEnd >= 0 && daysSinceEnd < PAYMENT_DELAY_DAYS) {
    return 'Pode estar incompleto: o relatório da Shopee só traz pedidos já pagos.'
  }
  return null
}
