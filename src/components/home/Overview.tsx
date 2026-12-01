import { calculateDifference } from '../../services/calculations/comparison'
import type { Month } from '../../services/calculations/monthReport'
import type { Trend, TrendValues } from '../../services/calculations/trend'
import { formatCurrency } from '../../services/format/currency'
import { formatMonth } from '../../services/format/monthMessages'
import { focusClass } from '../ui/styles'
import { TrendCard } from './TrendCard'

interface Metric {
  title: string
  read: (values: TrendValues) => number | null
  format: (value: number) => string
  lowerIsBetter?: boolean
  needsCosts?: boolean
}

const count = (value: number) => String(value)

const metrics: Metric[] = [
  { title: 'Vendas', read: (v) => v.revenue, format: formatCurrency },
  { title: 'Lucro', read: (v) => v.profit, format: formatCurrency, needsCosts: true },
  { title: 'Pedidos', read: (v) => v.orders, format: count },
  { title: 'Produtos vendidos', read: (v) => v.units, format: count },
  {
    title: 'Média por pedido',
    read: (v) => (v.orders === 0 ? null : Math.round(v.revenue / v.orders)),
    format: formatCurrency,
  },
  { title: 'Taxas e frete', read: (v) => v.fees, format: formatCurrency, lowerIsBetter: true },
]

const selectClass = `rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium ${focusClass}`

interface OverviewProps {
  trend: Trend
  months: Month[]
  selected: Month
  baseMonth: Month | null
  onSelect: (month: Month) => void
  onCompare: (month: Month) => void
}

export function Overview({ trend, months, selected, baseMonth, onSelect, onCompare }: OverviewProps) {
  return (
    <section aria-labelledby="inicio-visao" className="flex flex-col gap-6">
      <div>
        <h2 id="inicio-visao" className="text-xl font-semibold">
          Visão geral
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-3 border-b border-slate-200 pb-5">
          <label htmlFor="mes-escolhido" className="sr-only">
            Mês em detalhe
          </label>
          <select
            id="mes-escolhido"
            className={selectClass}
            value={selected}
            onChange={(event) => onSelect(event.target.value)}
          >
            {months.map((month) => (
              <option key={month} value={month}>
                {formatMonth(month)}
              </option>
            ))}
          </select>
          {baseMonth !== null && (
            <>
              <label htmlFor="mes-comparado" className="text-sm text-slate-600">
                comparado com
              </label>
              <select
                id="mes-comparado"
                className={selectClass}
                value={baseMonth}
                onChange={(event) => onCompare(event.target.value)}
              >
                {months
                  .filter((month) => month !== selected)
                  .map((month) => (
                    <option key={month} value={month}>
                      {formatMonth(month)}
                    </option>
                  ))}
              </select>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const current = metric.read(trend.total)
          const base = trend.baseTotal === null ? null : metric.read(trend.baseTotal)
          const baseKnown = !metric.needsCosts || trend.baseProfitKnown
          const shownBase = base !== null && baseKnown ? base : null

          return (
            <TrendCard
              key={metric.title}
              title={metric.title}
              percent={
                current === null || shownBase === null ? null : calculateDifference(current, shownBase).percent
              }
              lowerIsBetter={metric.lowerIsBetter}
              value={current === null ? '—' : metric.format(current)}
              baseValue={shownBase === null ? null : metric.format(shownBase)}
              format={metric.format}
              unavailable={metric.needsCosts && !trend.profitKnown ? 'Falta o valor de compra.' : undefined}
              rows={trend.points.map((point) => ({
                date: point.date,
                baseDate: baseKnown ? point.baseDate : null,
                current: point.current === null ? null : metric.read(point.current),
                base: point.base === null || !baseKnown ? null : metric.read(point.base),
              }))}
            />
          )
        })}
      </div>

      <p className="text-sm text-slate-600">
        Valores acumulados desde o dia 1.
        {baseMonth !== null && (
          <>
            {' '}
            Linha azul: {formatMonth(selected)}. Linha cinza: {formatMonth(baseMonth)}.
          </>
        )}
      </p>
    </section>
  )
}
