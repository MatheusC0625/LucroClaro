import { useState } from 'react'
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { calculateDifference } from '../../services/calculations/comparison'
import { MIN_DAYS_TO_COMPARE } from '../../services/calculations/monthComparison'
import type { MonthPoint } from '../../services/calculations/monthlySeries'
import type { Month } from '../../services/calculations/monthReport'
import type { ProfitSummary } from '../../services/calculations/profit'
import { formatCurrency } from '../../services/format/currency'
import { describeMargin, describeProfitChange } from '../../services/format/dashboardMessages'
import { formatMonth, formatShortMonth } from '../../services/format/monthMessages'
import { formatPercent } from '../../services/format/percent'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { Icon } from '../ui/Icon'
import { focusClass, sectionTitleClass } from '../ui/styles'

type Metric = 'profit' | 'sales'

const metricLabels: Record<Metric, string> = { profit: 'Lucro', sales: 'Vendas' }
const PARTIAL_MIN_HEIGHT = 26

const barColors: Record<Metric, { strong: string; soft: string }> = {
  profit: { strong: 'var(--chart-main)', soft: 'var(--chart-soft)' },
  sales: { strong: 'var(--chart-sales-strong)', soft: 'var(--chart-sales-soft)' },
}

interface ChartRow extends MonthPoint {
  label: string
  value: number | undefined
  partial: boolean
}

function ChartTooltip({ row, metric }: { row: ChartRow | undefined; metric: Metric }) {
  if (!row) return null
  const cents = metric === 'sales' ? row.revenue : row.profit
  const loss = metric === 'profit' && cents !== null && cents < 0

  return (
    <div className="rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm shadow-md">
      <p className="font-semibold">
        {formatMonth(row.month)}
        {row.partial && ' (parcial)'}
      </p>
      <p className="mt-1">
        <span className="text-slate-600">{loss ? 'Prejuízo' : metricLabels[metric]}: </span>
        <strong>{cents === null ? 'falta valor de compra' : formatCurrency(Math.abs(cents))}</strong>
      </p>
      <p className="text-slate-600">
        {row.orders} {row.orders === 1 ? 'pedido' : 'pedidos'}
      </p>
    </div>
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

function Stat({ title, cents, note, change }: { title: string; cents: number | null; note: string; change?: number | null }) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-slate-600">{title}</p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span className={`text-2xl font-bold ${cents !== null && cents < 0 ? 'text-red-700' : ''}`}>
          {cents === null ? '—' : <AnimatedMoney cents={cents} />}
        </span>
        {change !== undefined && change !== null && (
          <span className={`text-sm font-semibold ${change < 0 ? 'text-red-800' : 'text-green-800'}`}>
            <span aria-hidden="true">{change < 0 ? '↓ ' : change > 0 ? '↑ ' : ''}</span>
            {formatPercent(Math.abs(change))}
          </span>
        )}
      </p>
      <p className="mt-1 text-sm text-slate-600">{note}</p>
    </div>
  )
}

interface MonthlyPanelProps {
  series: MonthPoint[]
  selected: Month
  currentMonth: Month
  summary: ProfitSummary
  baseMonth: Month | null
  base: ProfitSummary | null
  tooEarly: boolean
  onSelect: (month: Month) => void
}

export function MonthlyPanel({
  series,
  selected,
  currentMonth,
  summary,
  baseMonth,
  base,
  tooEarly,
  onSelect,
}: MonthlyPanelProps) {
  const [chosenMetric, setMetric] = useState<Metric>('profit')
  const hasAnyProfit = series.some((point) => point.profit !== null && point.orders > 0)
  const metric: Metric = hasAnyProfit ? chosenMetric : 'sales'
  const waitingForCosts = summary.unknownCostSkus.length > 0
  const inProgress = selected === currentMonth

  const read = (source: ProfitSummary, which: Metric) => {
    if (which === 'sales') return source.revenue
    return source.unknownCostSkus.length > 0 ? null : source.profit
  }

  const current = read(summary, metric)
  const previous = base !== null && base.orderCount > 0 ? read(base, metric) : null
  const comparable = current !== null && previous !== null && !tooEarly
  const change = comparable ? calculateDifference(current, previous).percent : null
  const other: Metric = metric === 'profit' ? 'sales' : 'profit'
  const orders = `${summary.orderCount} ${summary.orderCount === 1 ? 'pedido' : 'pedidos'}`

  let currentNote = `${orders} no mês.`
  if (current === null) currentNote = 'Informe o valor de compra para ver o lucro.'
  else if (tooEarly && previous !== null) currentNote = `A comparação aparece a partir do dia ${MIN_DAYS_TO_COMPARE}.`
  else if (metric === 'profit' && comparable && baseMonth) {
    currentNote = describeProfitChange(current, {
      profit: previous,
      label: inProgress ? `no mesmo período de ${formatMonth(baseMonth)}` : `em ${formatMonth(baseMonth)}`,
    })
  }

  const otherNote =
    other === 'sales'
      ? `${orders} no mês.`
      : waitingForCosts
        ? 'Falta o valor de compra.'
        : summary.margin === null
          ? ''
          : describeMargin(summary.margin)

  const data: ChartRow[] = series.map((point) => {
    const cents = metric === 'sales' ? point.revenue : point.profit
    return {
      ...point,
      label: formatShortMonth(point.month),
      value: cents === null ? undefined : cents / 100,
      partial: point.month === currentMonth,
    }
  })
  const partialRow = data.find((row) => row.partial)

  return (
    <section aria-labelledby="painel-meses" className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="painel-meses" className={`flex items-center gap-2 ${sectionTitleClass}`}>
          <Icon name="wallet" className="h-4 w-4 text-brand-700" />
          {metricLabels[metric]} mês a mês
        </h2>
        <div role="group" aria-label="O que o gráfico mostra" className="inline-flex gap-1 rounded-lg bg-slate-100 p-1">
          {(['profit', 'sales'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={metric === option}
              disabled={option === 'profit' && !hasAnyProfit}
              onClick={() => setMetric(option)}
              className={`rounded-md px-3 py-1 text-sm font-medium disabled:opacity-50 ${focusClass} ${
                metric === option ? 'bg-surface text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {metricLabels[option]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Stat
          title={`${metricLabels[metric]} em ${formatMonth(selected)}`}
          cents={current}
          change={change}
          note={currentNote}
        />
        <Stat
          title={baseMonth ? formatMonth(baseMonth) : 'Mês anterior'}
          cents={previous}
          note={baseMonth === null ? 'Ainda não há mês anterior.' : inProgress ? 'Até o mesmo dia.' : 'Mês fechado.'}
        />
        <Stat title={`${metricLabels[other]} em ${formatMonth(selected)}`} cents={read(summary, other)} note={otherNote} />
      </div>

      <div
        role="img"
        aria-label={`Gráfico de barras com ${metricLabels[metric].toLowerCase()} de cada mês. Os mesmos números estão na tabela a seguir.`}
        className="mt-6 h-72 cursor-pointer"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 12, right: 4, left: 4, bottom: 0 }}
            onClick={(state) => {
              if (state?.activeTooltipIndex === undefined || state.activeTooltipIndex === null) return
              const row = data[Number(state.activeTooltipIndex)]
              if (row && row.orders > 0) onSelect(row.month)
            }}
          >
            <XAxis
              dataKey="label"
              height={partialRow ? 40 : 30}
              tickLine={false}
              axisLine={false}
              tick={({ x, y, payload }) => (
                <MonthTick x={x} y={y} label={String(payload.value)} partial={payload.value === partialRow?.label} />
              )}
            />
            <YAxis hide />
            <ReferenceLine y={0} stroke="var(--chart-grid)" />
            <Tooltip
              cursor={{ fill: 'rgba(100, 116, 139, 0.12)', stroke: 'none' }}
              content={({ active, payload }) => (
                <ChartTooltip metric={metric} row={active ? (payload?.[0]?.payload as ChartRow | undefined) : undefined} />
              )}
            />
            <Bar
              dataKey="value"
              barSize={18}
              radius={[9, 9, 9, 9]}
              minPointSize={(value: unknown, index: number) => (data[index]?.partial && value ? PARTIAL_MIN_HEIGHT : 0)}
            >
              {data.map((row) => {
                const isSelected = row.month === selected
                const loss = (row.value ?? 0) < 0
                const color = loss ? 'var(--chart-loss)' : isSelected ? barColors[metric].strong : barColors[metric].soft
                return (
                  <Cell
                    key={row.month}
                    fill={color}
                    stroke={row.partial ? barColors[metric].strong : undefined}
                    strokeWidth={row.partial ? 1.5 : 0}
                    strokeDasharray={row.partial ? '4 3' : undefined}
                    style={isSelected ? { filter: `drop-shadow(0 0 6px ${color})` } : undefined}
                  />
                )
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="sr-only">
        <table>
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
      </div>

      <p className="mt-2 text-sm text-slate-600">
        Clique em uma barra para ver o mês.
        {partialRow &&
          ` Tracejada: mês em andamento, ${formatCurrency(partialRow.revenue)} em vendas até agora.`}
        {metric === 'profit' &&
          series.some((point) => point.profit === null) &&
          ' Meses sem valor de compra ficam sem barra.'}
      </p>
    </section>
  )
}
