import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import type { Month } from './monthReport'
import { filterOrdersByPeriod, getMonthPeriod } from './periods'
import { summarizeProfit, type CostContext, type ProfitSummary } from './profit'

export function summarizeComparisonMonth(
  orders: Order[],
  context: CostContext,
  month: Month,
  baseMonth: Month,
  today: ISODate,
): ProfitSummary {
  const { start, end } = getMonthPeriod(`${baseMonth}-01`)
  const sameDay = `${baseMonth}-${today.slice(8, 10)}`
  const inProgress = month === today.slice(0, 7)

  return summarizeProfit(
    filterOrdersByPeriod(orders, { start, end: inProgress && sameDay < end ? sameDay : end }),
    context,
  )
}
