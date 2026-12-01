import type { CostContext } from '../../services/calculations/profit'
import { estimateUnitProfit } from '../../services/calculations/unitEstimate'
import { formatCurrency } from '../../services/format/currency'
import { todayISO } from '../../services/format/date'
import type { Cents } from '../../types/money'
import type { Order } from '../../types/order'

interface UnitEstimateTextProps {
  orders: Order[]
  context: CostContext
  sku: string
  salePrice: Cents | undefined
  unitCost: Cents
}

export function UnitEstimateText({ orders, context, sku, salePrice, unitCost }: UnitEstimateTextProps) {
  if (!salePrice) return null
  const estimate = estimateUnitProfit({ orders, context, sku, salePrice, unitCost, today: todayISO() })
  if (!estimate) return null

  const loss = estimate.profit < 0
  const source = estimate.basedOn === 'sales' ? 'pelas suas vendas' : 'pelas taxas cadastradas'

  return (
    <p className={`text-sm font-medium ${loss ? 'text-red-700' : 'text-emerald-800'}`}>
      Em cada venda de {formatCurrency(salePrice)} {loss ? 'você perde' : 'sobram'} cerca de{' '}
      {formatCurrency(Math.abs(estimate.profit))} ({source}).
    </p>
  )
}
