import type { Month, MonthReport } from '../../services/calculations/monthReport'
import { formatCurrency } from '../../services/format/currency'
import { formatDate } from '../../services/format/date'
import { formatMonth } from '../../services/format/monthMessages'
import { formatPercent } from '../../services/format/percent'
import { productLabel } from '../../services/format/productMessages'
import { cardClass, inputClass, labelClass } from '../ui/styles'

interface MonthColumnProps {
  id: string
  label: string
  report: MonthReport
  months: Month[]
  highestDay: number
  warning: string | null
  registeredSkus: Set<string>
  onChange: (month: Month) => void
}

const PEAK_ROWS = 3
const headCell = 'py-2 text-right font-semibold text-slate-700'

export function MonthColumn({
  id,
  label,
  report,
  months,
  highestDay,
  warning,
  registeredSkus,
  onChange,
}: MonthColumnProps) {
  const { summary } = report
  const waitingForCosts = summary.unknownCostSkus.length > 0
  const peakDates = new Set(report.peakDays.slice(0, 1).map((day) => day.date))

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
    {
      label: 'Média por pedido',
      value: report.averageOrder === null ? '—' : formatCurrency(report.averageOrder),
    },
    { label: 'Dias com venda', value: `${report.daysWithSales} de ${report.daily.length}` },
  ]

  return (
    <section aria-label={formatMonth(report.month)} className={`${cardClass} flex flex-col gap-5`}>
      <div>
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        <select id={id} className={inputClass} value={report.month} onChange={(event) => onChange(event.target.value)}>
          {months.map((month) => (
            <option key={month} value={month}>
              {formatMonth(month)}
            </option>
          ))}
        </select>
        {warning !== null && <p className="mt-1 min-h-10 text-sm text-amber-800">{warning}</p>}
      </div>

      <table className="w-full text-sm">
        <caption className="sr-only">Resumo de {formatMonth(report.month)}</caption>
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

      <div>
        <h2 className="font-semibold">Vendas dia a dia</h2>
        <div
          role="img"
          aria-label={`Pedidos por dia em ${formatMonth(report.month)}. Os dias de pico estão na tabela abaixo.`}
          className="mt-2 flex h-24 items-end gap-px border-b border-slate-300"
        >
          {report.daily.map((day) => (
            <div
              key={day.date}
              title={`${formatDate(day.date)}: ${day.orders} pedidos`}
              className={`flex-1 rounded-t-sm ${peakDates.has(day.date) ? 'bg-amber-500' : 'bg-emerald-600'}`}
              style={{ height: `${highestDay === 0 ? 0 : (day.orders / highestDay) * 100}%` }}
            />
          ))}
        </div>
        <div aria-hidden="true" className="flex justify-between text-xs text-slate-600">
          <span>dia 1</span>
          <span>dia {report.daily.length}</span>
        </div>
      </div>

      <table className="w-full text-sm">
        <caption className="pb-1 text-left font-semibold">Dias de pico</caption>
        <thead className="border-b border-slate-200">
          <tr>
            <th scope="col" className="py-2 text-left font-semibold text-slate-700">Dia</th>
            <th scope="col" className={headCell}>Pedidos</th>
            <th scope="col" className={headCell}>Vendeu</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: PEAK_ROWS }, (_, index) => {
            const day = report.peakDays[index]
            return (
              <tr key={index} className="border-b border-slate-100 last:border-0">
                <td className="py-2">{day ? formatDate(day.date) : '—'}</td>
                <td className="py-2 text-right">{day?.orders ?? '—'}</td>
                <td className="whitespace-nowrap py-2 text-right">{day ? formatCurrency(day.revenue) : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <table className="w-full text-sm">
        <caption className="pb-1 text-left font-semibold">Produtos do mês</caption>
        <thead className="border-b border-slate-200">
          <tr>
            <th scope="col" className="py-2 text-left font-semibold text-slate-700">Produto</th>
            <th scope="col" className={headCell}>Qtd.</th>
            <th scope="col" className={headCell}>Lucro</th>
          </tr>
        </thead>
        <tbody>
          {report.products.length === 0 && (
            <tr>
              <td colSpan={3} className="py-2 text-slate-600">Nenhuma venda neste mês.</td>
            </tr>
          )}
          {report.products.map((product) => (
            <tr key={product.key} className="border-b border-slate-100 last:border-0">
              <td className="py-2 pr-2">{productLabel(product)}</td>
              <td className="py-2 pl-2 text-right">{product.unitsSold}</td>
              <td
                className={`whitespace-nowrap py-2 pl-3 text-right font-semibold ${
                  !registeredSkus.has(product.sku) ? 'text-amber-800' : product.profit < 0 ? 'text-red-700' : ''
                }`}
              >
                {registeredSkus.has(product.sku) ? formatCurrency(product.profit) : 'Falta custo'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
