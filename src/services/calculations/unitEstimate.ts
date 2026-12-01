import type { Cents } from '../../types/money'
import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import { calculateOrderProfit, pickFeeSettings, type CostContext } from './profit'

export interface UnitEstimate {
  profit: Cents
  basedOn: 'sales' | 'settings'
}

interface UnitEstimateInput {
  orders: Order[]
  context: CostContext
  sku: string
  salePrice: Cents
  unitCost: Cents
  today: ISODate
}

function feeShareFromSales(orders: Order[], context: CostContext, sku: string): number | null {
  let fees = 0
  let revenue = 0
  for (const order of orders) {
    if (order.status !== 'completed') continue
    for (const item of calculateOrderProfit(order, context).items) {
      if (item.sku !== sku) continue
      fees += item.platformFees
      revenue += item.revenue
    }
  }
  return revenue > 0 ? fees / revenue : null
}

export function estimateUnitProfit({
  orders,
  context,
  sku,
  salePrice,
  unitCost,
  today,
}: UnitEstimateInput): UnitEstimate | null {
  if (salePrice <= 0) return null

  const extras = context.extraCosts.filter((cost) => cost.active).reduce((sum, cost) => sum + cost.amount, 0)
  const share = feeShareFromSales(orders, context, sku)

  if (share !== null) {
    return { profit: salePrice - Math.round(salePrice * share) - unitCost - extras, basedOn: 'sales' }
  }

  const settings = pickFeeSettings(context.feeSettings, today)
  if (!settings) return null

  const fees = Math.round((salePrice * settings.commissionPercent) / 100) + settings.fixedFeePerItem
  return { profit: salePrice - fees - unitCost - extras, basedOn: 'settings' }
}
