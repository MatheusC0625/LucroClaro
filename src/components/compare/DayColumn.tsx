import type { DayReport } from '../../services/calculations/dayReport'
import { formatDate } from '../../services/format/date'
import type { ISODate } from '../../types/period'
import { cardClass, inputClass, labelClass } from '../ui/styles'
import { ProductsTable } from './ProductsTable'
import { SummaryTable } from './SummaryTable'

interface DayColumnProps {
  id: string
  label: string
  report: DayReport
  days: ISODate[]
  today: ISODate
  registeredSkus: Set<string>
  onChange: (day: ISODate) => void
}

export function DayColumn({ id, label, report, days, today, registeredSkus, onChange }: DayColumnProps) {
  return (
    <section aria-label={formatDate(report.day)} className={`${cardClass} flex flex-col gap-5`}>
      <div>
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        <select id={id} className={inputClass} value={report.day} onChange={(event) => onChange(event.target.value)}>
          {days.map((day) => (
            <option key={day} value={day}>
              {formatDate(day)}
              {day === today ? ' (hoje)' : ''}
            </option>
          ))}
        </select>
        {report.day === today && <p className="mt-1 min-h-10 text-sm text-amber-800">Dia ainda em andamento.</p>}
      </div>

      <SummaryTable caption={`Resumo de ${formatDate(report.day)}`} summary={report.summary} />

      <ProductsTable
        title="Produtos do dia"
        empty="Nenhuma venda neste dia."
        products={report.products}
        registeredSkus={registeredSkus}
      />
    </section>
  )
}
