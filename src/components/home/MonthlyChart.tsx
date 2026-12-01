import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { MonthPoint } from '../../services/calculations/monthlySeries'
import type { Month } from '../../services/calculations/monthReport'
import { formatCurrency } from '../../services/format/currency'
import { formatMonth, formatShortMonth } from '../../services/format/monthMessages'
import { inputClass, labelClass, sectionTitleClass } from '../ui/styles'

const SALES_COLOR = 'var(--chart-sales)'
const PROFIT_COLOR = 'var(--chart-main)'
const LOSS_COLOR = 'var(--chart-loss)'
const PARTIAL_MIN_HEIGHT = 14

const formatAxis = (value: number) =>
  `R$\u00a0${new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`

interface ChartRow extends MonthPoint {
  label: string
  sales: number
  gain: number | undefined
  partial: boolean
}

function ChartTooltip({ row }: { row: ChartRow | undefined }) {
  if (!row) return null
  const loss = row.profit !== null && row.profit < 0

  return (
    <div className="min-w-48 rounded-lg border border-slate-200 bg-surface text-sm shadow-md">
      <div className="flex justify-between gap-4 border-b border-slate-200 px-3 py-2">
        <span className="font-semibold">
          {formatMonth(row.month)}
          {row.partial && ' (parcial)'}
        </span>
        <span className="text-slate-600">
          {row.orders} {row.orders === 1 ? 'pedido' : 'pedidos'}
        </span>
      </div>
      <dl className="flex flex-col gap-1 px-3 py-2">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-3 rounded-full" style={{ background: SALES_COLOR }} />
          <dd className="font-semibold">{formatCurrency(row.revenue)}</dd>
          <dt className="ml-auto pl-4 text-slate-600">Vendas</dt>
        </div>
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-3 rounded-full" style={{ background: loss ? LOSS_COLOR : PROFIT_COLOR }} />
          <dd className="font-semibold">{row.profit === null ? '—' : formatCurrency(row.profit)}</dd>
          <dt className="ml-auto pl-4 text-slate-600">
            {row.profit === null ? 'Falta valor de compra' : loss ? 'Prejuízo' : 'Lucro'}
          </dt>
        </div>
      </dl>
    </div>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ background: color }} />
      {label}
    </span>
  )
}

interface MonthTickProps {
  x: number | string
  y: number | string
  label: string
  partial: boolean
}

function MonthTick({ x, y, label, partial }: MonthTickProps) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={12} className="recharts-cartesian-axis-tick-value">
      <tspan x={x} dy="0.9em">
        {label}
      </tspan>
      {partial && (
        <tspan x={x} dy="1.2em">
          parcial
        </tspan>
      )}
    </text>
  )
}

function barStyle(row: ChartRow, color: string, selected: Month) {
  if (row.partial) {
    return { fill: color, fillOpacity: 0.3, stroke: color, strokeWidth: 1.5, strokeDasharray: '4 3' }
  }
  return { fill: color, fillOpacity: row.month === selected ? 1 : 0.65 }
}

interface MonthlyChartProps {
  series: MonthPoint[]
  selected: Month
  currentMonth: Month
  onSelect: (month: Month) => void
}

export function MonthlyChart({ series, selected, currentMonth, onSelect }: MonthlyChartProps) {
  const data: ChartRow[] = series.map((point) => ({
    ...point,
    label: formatShortMonth(point.month),
    sales: point.revenue / 100,
    gain: point.profit === null ? undefined : point.profit / 100,
    partial: point.month === currentMonth,
  }))
  const partialRow = data.find((row) => row.partial)
  const partialLabel = partialRow?.label
  const minHeight = (value: unknown, index: number) => (data[index]?.partial && value ? PARTIAL_MIN_HEIGHT : 0)
  const hasLoss = series.some((point) => point.profit !== null && point.profit < 0)

  return (
    <section aria-labelledby="grafico-meses">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="grafico-meses" className={sectionTitleClass}>
            Vendas e lucro mês a mês
          </h2>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
            <LegendItem color={SALES_COLOR} label="Vendas" />
            <LegendItem color={PROFIT_COLOR} label="Lucro" />
            {hasLoss && <LegendItem color={LOSS_COLOR} label="Prejuízo" />}
            {partialRow && (
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-3 w-3 rounded-sm border border-dashed border-slate-700" />
                Mês parcial: {formatCurrency(partialRow.revenue)} em vendas até agora
              </span>
            )}
          </div>
        </div>
        <div className="w-full sm:w-56">
          <label htmlFor="mes-escolhido" className={labelClass}>
            Mês em detalhe
          </label>
          <select
            id="mes-escolhido"
            className={inputClass}
            value={selected}
            onChange={(event) => onSelect(event.target.value)}
          >
            {[...series]
              .reverse()
              .filter((point) => point.orders > 0)
              .map((point) => (
                <option key={point.month} value={point.month}>
                  {formatMonth(point.month)}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div
        role="img"
        aria-label="Gráfico de barras com vendas e lucro de cada mês. Os mesmos números estão na tabela a seguir."
        className="mt-4 h-80 cursor-pointer rounded-lg border border-slate-200 bg-card p-3"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            barGap={2}
            margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
            onClick={(state) => {
              if (state?.activeTooltipIndex === undefined || state.activeTooltipIndex === null) return
              const row = data[Number(state.activeTooltipIndex)]
              if (row && row.orders > 0) onSelect(row.month)
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              height={partialLabel ? 40 : 30}
              tickLine={false}
              tick={({ x, y, payload }) => (
                <MonthTick x={x} y={y} label={String(payload.value)} partial={payload.value === partialLabel} />
              )}
            />
            <YAxis tickFormatter={formatAxis} width={80} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
            <ReferenceLine y={0} stroke="var(--chart-compare)" />
            <Tooltip
              cursor={{ fill: 'rgba(100, 116, 139, 0.15)', stroke: 'none' }}
              content={({ active, payload }) => (
                <ChartTooltip row={active ? (payload?.[0]?.payload as ChartRow | undefined) : undefined} />
              )}
            />
            <Bar dataKey="sales" fill={SALES_COLOR} maxBarSize={24} minPointSize={minHeight} radius={[4, 4, 0, 0]}>
              {data.map((row) => (
                <Cell key={row.month} {...barStyle(row, SALES_COLOR, selected)} />
              ))}
            </Bar>
            <Bar dataKey="gain" fill={PROFIT_COLOR} maxBarSize={24} minPointSize={minHeight} radius={[4, 4, 0, 0]}>
              {data.map((row) => (
                <Cell
                  key={row.month}
                  {...barStyle(row, (row.gain ?? 0) < 0 ? LOSS_COLOR : PROFIT_COLOR, selected)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only">
        <caption>Vendas e lucro de cada mês</caption>
        <thead>
          <tr>
            <th scope="col">Mês</th>
            <th scope="col">Vendas</th>
            <th scope="col">Lucro</th>
          </tr>
        </thead>
        <tbody>
          {series.map((point) => (
            <tr key={point.month}>
              <th scope="row">
                {formatMonth(point.month)}
                {point.month === currentMonth && ' (parcial)'}
              </th>
              <td>{formatCurrency(point.revenue)}</td>
              <td>{point.profit === null ? 'Falta valor de compra' : formatCurrency(point.profit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-slate-600">
        Clique em um mês para ver os números dele acima.
        {series.some((point) => point.profit === null) && ' A barra de lucro aparece depois que você informa o valor de compra.'}
      </p>
    </section>
  )
}
