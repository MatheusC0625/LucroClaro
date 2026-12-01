import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDate } from '../../services/format/date'
import type { ISODate } from '../../types/period'
import { ChangeBadge } from '../ui/ChangeBadge'

export interface TrendRow {
  date: ISODate | null
  baseDate: ISODate | null
  current: number | null
  base: number | null
}

interface TrendCardProps {
  title: string
  percent: number | null
  lowerIsBetter?: boolean
  value: string
  baseValue: string | null
  rows: TrendRow[]
  format: (value: number) => string
  unavailable?: string
}

function TrendTooltip({ row, format }: { row: TrendRow | undefined; format: (value: number) => string }) {
  if (!row) return null

  const lines = [
    { date: row.date, value: row.current, color: 'var(--chart-main)' },
    { date: row.baseDate, value: row.base, color: 'var(--chart-compare)' },
  ]

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      {lines.map(
        (line) =>
          line.date !== null &&
          line.value !== null && (
            <p key={line.color} className="flex items-center gap-2 whitespace-nowrap">
              <span aria-hidden="true" className="h-1 w-3 rounded-full" style={{ background: line.color }} />
              <span className="text-slate-600">até {formatDate(line.date)}</span>
              <strong className="ml-auto pl-3">{format(line.value)}</strong>
            </p>
          ),
      )}
    </div>
  )
}

export function TrendCard({
  title,
  percent,
  lowerIsBetter,
  value,
  baseValue,
  rows,
  format,
  unavailable,
}: TrendCardProps) {
  const dates = rows.flatMap((row) => (row.date ? [row.date] : []))
  const isSinglePoint = rows.filter((row) => row.current !== null).length === 1

  return (
    <article aria-label={title} className="min-w-0">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {!unavailable && <ChangeBadge percent={percent} lowerIsBetter={lowerIsBetter} />}
      </div>

      {unavailable ? (
        <p className="mt-2 text-sm text-amber-800">{unavailable}</p>
      ) : (
        <>
          <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-2xl font-semibold">{value}</span>
            {baseValue !== null && <span className="text-sm text-slate-600">antes {baseValue}</span>}
          </p>

          <div
            role="img"
            aria-label={`Evolução de ${title.toLowerCase()} dia a dia. Valor no período: ${value}${
              baseValue === null ? '' : `, antes ${baseValue}`
            }.`}
            className="mt-3 h-28"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" hide />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip
                  cursor={{ stroke: 'var(--chart-compare)', strokeWidth: 1 }}
                  content={({ active, payload }) => (
                    <TrendTooltip
                      row={active ? (payload?.[0]?.payload as TrendRow | undefined) : undefined}
                      format={format}
                    />
                  )}
                />
                <Line dataKey="base" stroke="var(--chart-compare)" strokeWidth={2} dot={false} />
                <Line
                  dataKey="current"
                  stroke="var(--chart-main)"
                  strokeWidth={2}
                  dot={isSinglePoint ? { r: 4, fill: 'var(--chart-main)' } : false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-1 flex justify-between text-xs text-slate-600">
            <span>{formatDate(dates[0])}</span>
            <span>{formatDate(dates[dates.length - 1])}</span>
          </div>
        </>
      )}
    </article>
  )
}
