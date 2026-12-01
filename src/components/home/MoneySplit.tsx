import type { ProfitSummary } from '../../services/calculations/profit'
import { formatCurrency } from '../../services/format/currency'
import { formatPercent } from '../../services/format/percent'

interface Segment {
  label: string
  amount: number
  color: string
}

function listSegments(summary: ProfitSummary): Segment[] {
  const fees = { label: 'Taxas e frete', amount: summary.platformFees + summary.shippingCost, color: 'var(--chart-fee)' }

  if (summary.unknownCostSkus.length > 0) {
    return [{ label: 'Sobrou depois das taxas', amount: summary.revenue - fees.amount, color: 'var(--chart-main)' }, fees]
  }

  return [
    { label: 'Lucro', amount: summary.profit, color: 'var(--chart-main)' },
    { label: 'Compra dos produtos', amount: summary.productCosts, color: 'var(--chart-cost)' },
    fees,
    { label: 'Custos extras', amount: summary.extraCosts, color: 'var(--chart-other)' },
  ]
}

export function MoneySplit({ summary }: { summary: ProfitSummary }) {
  const segments = listSegments(summary)
  const visible = segments.filter((segment) => segment.amount > 0)
  const whole = visible.reduce((sum, segment) => sum + segment.amount, 0)

  return (
    <div>
      <p className="mb-2 text-sm font-medium">Para onde foi o dinheiro</p>
      <div aria-hidden="true" className="flex h-1.5 w-full gap-0.5">
        {visible.map((segment) => (
          <span
            key={segment.label}
            className="h-full min-w-1 rounded-full"
            style={{ width: `${(segment.amount / whole) * 100}%`, background: segment.color }}
          />
        ))}
      </div>
      <dl className="mt-3 flex flex-col gap-1.5 text-sm">
        {segments.filter((segment) => segment.amount !== 0).map((segment) => (
          <div key={segment.label} className="flex flex-wrap items-center gap-x-2">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: segment.color }} />
            <dt className="font-medium">{segment.amount < 0 ? 'Prejuízo' : segment.label}</dt>
            <dd className="text-slate-600">
              {formatCurrency(Math.abs(segment.amount))}
              {summary.revenue > 0 && ` (${formatPercent(Math.abs(segment.amount) / summary.revenue)})`}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
