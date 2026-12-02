import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { PeriodPoint } from '../../services/calculations/dayReport'
import { formatCurrency } from '../../services/format/currency'
import { formatDate } from '../../services/format/date'
import { formatMonth, formatShortMonth } from '../../services/format/monthMessages'
import { sectionTitleClass } from '../ui/styles'

const SALES_COLOR = 'var(--chart-sales)'
const PROFIT_COLOR = 'var(--chart-main)'
const LOSS_COLOR = 'var(--chart-loss)'
const PARTIAL_MIN_HEIGHT = 14

const formatAxis = (value: number) =>
  `R$\u00a0${new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}`

type Unit = 'month' | 'day'

interface ChartRow extends PeriodPoint {
  label: string
  title: string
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
          {row.title}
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

function PeriodTick({ x, y, label, partialText }: { x: number | string; y: number | string; label: string; partialText: string | null }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={12} className="recharts-cartesian-axis-tick-value">
      <tspan x={x} dy="0.9em">
        {label}
      </tspan>
      {partialText && (
        <tspan x={x} dy="1.2em">
          {partialText}
        </tspan>
      )}
    </text>
  )
}

function barStyle(row: ChartRow, color: string, selected: string) {
  if (row.partial) {
    return { fill: color, fillOpacity: 0.3, stroke: color, strokeWidth: 1.5, strokeDasharray: '4 3' }
  }
  return { fill: color, fillOpacity: row.id === selected ? 1 : 0.65 }
}

const words = {
  month: {
    title: 'Vendas e lucro mês a mês',
    each: 'de cada mês',
    pick: 'um mês',
    tick: 'parcial',
    short: formatShortMonth,
    full: formatMonth,
    partialLegend: (value: string) => `Mês parcial: ${value} em vendas até agora`,
  },
  day: {
    title: 'Vendas e lucro dia a dia',
    each: 'de cada dia',
    pick: 'um dia',
    tick: 'hoje',
    short: (id: string) => formatDate(id).slice(0, 5),
    full: formatDate,
    partialLegend: (value: string) => `Hoje, dia em andamento: ${value} em vendas até agora`,
  },
}

interface PeriodChartProps {
  series: PeriodPoint[]
  selected: string
  partialId: string | null
  unit: Unit
  onSelect: (id: string) => void
}

export function PeriodChart({ series, selected, partialId, unit, onSelect }: PeriodChartProps) {
  const text = words[unit]
  const data: ChartRow[] = series.map((point) => ({
    ...point,
    label: text.short(point.id),
    title: text.full(point.id),
    sales: point.revenue / 100,
    gain: point.profit === null ? undefined : point.profit / 100,
    partial: point.id === partialId,
  }))
  const partialRow = data.find((row) => row.partial)
  const partialLabel = partialRow?.label
  const minHeight = (value: unknown, index: number) => (data[index]?.partial && value ? PARTIAL_MIN_HEIGHT : 0)
  const hasLoss = series.some((point) => point.profit !== null && point.profit < 0)

  return (
    <section aria-labelledby="grafico-periodo" className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-card p-5">
      <h2 id="grafico-periodo" className={sectionTitleClass}>
        {text.title}
      </h2>
      <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
        <LegendItem color={SALES_COLOR} label="Vendas" />
        <LegendItem color={PROFIT_COLOR} label="Lucro" />
        {hasLoss && <LegendItem color={LOSS_COLOR} label="Prejuízo" />}
        {partialRow && (
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-3 w-3 rounded-sm border border-dashed border-slate-700" />
            {text.partialLegend(formatCurrency(partialRow.revenue))}
          </span>
        )}
      </div>

      <div
        role="img"
        aria-label={`Gráfico de barras com vendas e lucro ${text.each}. Os mesmos números estão na tabela a seguir.`}
        className="mt-4 h-80 cursor-pointer"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            barGap={2}
            margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
            onClick={(state) => {
              if (state?.activeTooltipIndex === undefined || state.activeTooltipIndex === null) return
              const row = data[Number(state.activeTooltipIndex)]
              if (row && row.orders > 0) onSelect(row.id)
            }}
          >
            <XAxis
              dataKey="label"
              height={partialLabel ? 40 : 30}
              tickLine={false}
              tick={({ x, y, payload }) => (
                <PeriodTick
                  x={x}
                  y={y}
                  label={String(payload.value)}
                  partialText={payload.value === partialLabel ? text.tick : null}
                />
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
            <Bar dataKey="sales" fill={SALES_COLOR} maxBarSize={32} minPointSize={minHeight} radius={[4, 4, 0, 0]}>
              {data.map((row) => (
                <Cell key={row.id} {...barStyle(row, SALES_COLOR, selected)} />
              ))}
            </Bar>
            <Bar dataKey="gain" fill={PROFIT_COLOR} maxBarSize={32} minPointSize={minHeight} radius={[4, 4, 0, 0]}>
              {data.map((row) => (
                <Cell
                  key={row.id}
                  {...barStyle(row, (row.gain ?? 0) < 0 ? LOSS_COLOR : PROFIT_COLOR, selected)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="sr-only">
        <table>
          <caption>Vendas e lucro {text.each}</caption>
          <thead>
            <tr>
              <th scope="col">{unit === 'month' ? 'Mês' : 'Dia'}</th>
              <th scope="col">Vendas</th>
              <th scope="col">Lucro</th>
            </tr>
          </thead>
          <tbody>
            {series.map((point) => (
              <tr key={point.id}>
                <th scope="row">
                  {text.full(point.id)}
                  {point.id === partialId && ' (parcial)'}
                </th>
                <td>{formatCurrency(point.revenue)}</td>
                <td>{point.profit === null ? 'Falta valor de compra' : formatCurrency(point.profit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        Clique em {text.pick} para ver os números dele.
        {series.some((point) => point.profit === null) && ' A barra de lucro aparece depois que você informa o valor de compra.'}
      </p>
    </section>
  )
}
