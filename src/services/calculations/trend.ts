import type { Cents } from '../../types/money'
import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import { buildMonthReport, type Month } from './monthReport'
import { summarizeProfit, type CostContext } from './profit'

export interface TrendValues {
  revenue: Cents
  profit: Cents
  orders: number
  units: number
  fees: Cents
}

export interface TrendPoint {
  day: number
  date: ISODate | null
  baseDate: ISODate | null
  current: TrendValues | null
  base: TrendValues | null
}

export interface Trend {
  points: TrendPoint[]
  total: TrendValues
  baseTotal: TrendValues | null
  profitKnown: boolean
  baseProfitKnown: boolean
}

const EMPTY: TrendValues = { revenue: 0, profit: 0, orders: 0, units: 0, fees: 0 }

function accumulate(orders: Order[], context: CostContext, month: Month) {
  const report = buildMonthReport(orders, context, month)
  const byDate = new Map<ISODate, Order[]>()
  for (const order of orders) {
    byDate.set(order.createdDate, [...(byDate.get(order.createdDate) ?? []), order])
  }

  let running = EMPTY
  const days = report.daily.map(({ date }) => {
    const day = summarizeProfit(byDate.get(date) ?? [], context)
    running = {
      revenue: running.revenue + day.revenue,
      profit: running.profit + day.profit,
      orders: running.orders + day.orderCount,
      units: running.units + day.itemCount,
      fees: running.fees + day.platformFees + day.shippingCost,
    }
    return { date, values: running }
  })

  return { days, profitKnown: report.summary.unknownCostSkus.length === 0 }
}

export function buildTrend(
  orders: Order[],
  context: CostContext,
  month: Month,
  baseMonth: Month | null,
  today: ISODate,
): Trend {
  const current = accumulate(orders, context, month)
  const base = baseMonth === null ? null : accumulate(orders, context, baseMonth)
  const inProgress = month === today.slice(0, 7)
  const lastDay = inProgress ? Number(today.slice(8, 10)) : current.days.length

  const length = Math.max(current.days.length, base?.days.length ?? 0)
  const points: TrendPoint[] = Array.from({ length }, (_, index) => ({
    day: index + 1,
    date: current.days[index]?.date ?? null,
    baseDate: base?.days[index]?.date ?? null,
    current: index < lastDay ? (current.days[index]?.values ?? null) : null,
    base: base?.days[index]?.values ?? null,
  }))

  const baseEnd = base ? (inProgress ? Math.min(lastDay, base.days.length) : base.days.length) : 0

  return {
    points,
    total: current.days[lastDay - 1].values,
    baseTotal: base ? base.days[baseEnd - 1].values : null,
    profitKnown: current.profitKnown,
    baseProfitKnown: base?.profitKnown ?? false,
  }
}
