import type { Month, MonthReport } from '../../services/calculations/monthReport'
import { formatMonth } from '../../services/format/monthMessages'
import { cardClass, inputClass, labelClass } from '../ui/styles'
import { DailySalesChart } from './DailySalesChart'
import { ProductsTable } from './ProductsTable'
import { SummaryTable } from './SummaryTable'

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

      <SummaryTable
        caption={`Resumo de ${formatMonth(report.month)}`}
        summary={report.summary}
        extraRows={[{ label: 'Dias com venda', value: `${report.daysWithSales} de ${report.daily.length}` }]}
      />

      <DailySalesChart report={report} highestDay={highestDay} />

      <ProductsTable
        title="Produtos do mês"
        empty="Nenhuma venda neste mês."
        products={report.products}
        registeredSkus={registeredSkus}
      />
    </section>
  )
}
