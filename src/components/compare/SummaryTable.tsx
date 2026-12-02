import type { ProfitSummary } from '../../services/calculations/profit'
import { formatCurrency } from '../../services/format/currency'
import { formatPercent } from '../../services/format/percent'

interface SummaryTableProps {
  caption: string
  summary: ProfitSummary
  extraRows?: { label: string; value: string }[]
}

export function SummaryTable({ caption, summary, extraRows = [] }: SummaryTableProps) {
  const waitingForCosts = summary.unknownCostSkus.length > 0
  const average = summary.orderCount === 0 ? null : Math.round(summary.revenue / summary.orderCount)

  const rows: { label: string; value: string; strong?: boolean }[] = [
    { label: 'Pedidos', value: String(summary.orderCount) },
    { label: 'Produtos vendidos', value: String(summary.itemCount) },
    { label: 'Você vendeu', value: formatCurrency(summary.revenue) },
    { label: 'Taxas e frete da Shopee', value: formatCurrency(summary.platformFees + summary.shippingCost) },
    { label: 'Custo dos produtos', value: formatCurrency(summary.productCosts) },
    { label: 'Custos extras', value: formatCurrency(summary.extraCosts) },
    { label: 'Lucro', value: waitingForCosts ? 'Falta custo' : formatCurrency(summary.profit), strong: true },
    {
      label: 'Quanto virou lucro',
      value: waitingForCosts || summary.margin === null ? '—' : formatPercent(summary.margin),
    },
    { label: 'Média por pedido', value: average === null ? '—' : formatCurrency(average) },
    ...extraRows,
  ]

  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className="border-b border-slate-100 last:border-0">
            <th scope="row" className={`py-2 pr-3 text-left ${row.strong ? 'font-bold' : 'font-normal text-slate-700'}`}>
              {row.label}
            </th>
            <td className={`whitespace-nowrap py-2 text-right ${row.strong ? 'text-lg font-bold' : 'font-medium'}`}>
              {row.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
