import type { ProfitSummary } from '../../services/calculations/profit'
import { formatCurrency } from '../../services/format/currency'

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-slate-700">{label}</dt>
      <dd className="whitespace-nowrap">{value}</dd>
    </div>
  )
}

export function MonthMath({ summary }: { summary: ProfitSummary }) {
  const waitingForCosts = summary.unknownCostSkus.length > 0
  const fees = summary.platformFees + summary.shippingCost
  const result = waitingForCosts ? summary.revenue - fees : summary.profit
  const resultLabel = waitingForCosts ? 'Sobrou depois das taxas' : result < 0 ? 'Prejuízo' : 'Lucro'

  const discounts = [
    { label: 'Taxas e frete', amount: fees },
    { label: 'Compra dos produtos', amount: waitingForCosts ? 0 : summary.productCosts },
    { label: 'Custos extras', amount: waitingForCosts ? 0 : summary.extraCosts },
  ].filter((discount) => discount.amount > 0)

  return (
    <dl className="flex flex-col gap-2 text-sm">
      <Line label="Você vendeu" value={formatCurrency(summary.revenue)} />
      {discounts.map((discount) => (
        <Line key={discount.label} label={discount.label} value={`− ${formatCurrency(discount.amount)}`} />
      ))}
      <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-2 text-base font-semibold">
        <dt>{resultLabel}</dt>
        <dd className={`whitespace-nowrap ${result < 0 ? 'text-red-700' : ''}`}>{formatCurrency(Math.abs(result))}</dd>
      </div>
    </dl>
  )
}
