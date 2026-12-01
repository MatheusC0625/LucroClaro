import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DaySales, MonthReport } from '../../services/calculations/monthReport'
import { formatCurrency } from '../../services/format/currency'
import { formatDate } from '../../services/format/date'
import { formatMonth } from '../../services/format/monthMessages'

const DAY_COLOR = 'var(--chart-main)'
const PEAK_COLOR = 'var(--chart-peak)'

const countOrders = (orders: number) => `${orders} ${orders === 1 ? 'pedido' : 'pedidos'}`

function DayTooltip({ day }: { day: DaySales | undefined }) {
  if (!day) return null

  return (
    <div className="min-w-40 rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm shadow-md">
      <p className="font-semibold">{formatDate(day.date)}</p>
      {day.orders === 0 ? (
        <p className="text-slate-600">Sem vendas</p>
      ) : (
        <>
          <p className="text-slate-700">{countOrders(day.orders)}</p>
          <p className="text-base font-bold">{formatCurrency(day.revenue)}</p>
        </>
      )}
    </div>
  )
}

export function DailySalesChart({ report, highestDay }: { report: MonthReport; highestDay: number }) {
  const peak = report.peakDays[0]
  const days = report.daily
  const ticks = [days[0].date, days[14].date, days[days.length - 1].date]

  return (
    <div>
      <h2 className="font-semibold">Vendas dia a dia</h2>

      <div className="mt-2 rounded-lg border border-slate-200 p-3">
        {peak ? (
          <p className="flex flex-wrap items-center gap-x-2 text-sm">
            <span aria-hidden="true" className="h-3 w-3 rounded-sm" style={{ background: PEAK_COLOR }} />
            <span className="text-slate-600">Melhor dia:</span>
            <strong>{formatDate(peak.date)}</strong>
            <span className="text-slate-700">
              {countOrders(peak.orders)}, {formatCurrency(peak.revenue)}
            </span>
          </p>
        ) : (
          <p className="text-sm text-slate-600">Nenhuma venda neste mês.</p>
        )}

        <div
          role="img"
          aria-label={`Pedidos por dia em ${formatMonth(report.month)}. Os dias com venda estão na lista a seguir.`}
          className="mt-2 h-36"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={days} margin={{ top: 4, right: 18, left: 18, bottom: 0 }} barCategoryGap={1}>
              <XAxis
                dataKey="date"
                ticks={ticks}
                interval={0}
                tickLine={false}
                tick={{ fontSize: 12 }}
                tickFormatter={(date: string) => formatDate(date).slice(0, 5)}
              />
              <YAxis hide domain={[0, Math.max(highestDay, 1)]} />
              <Tooltip
                cursor={{ fill: 'rgba(100, 116, 139, 0.18)', stroke: 'none' }}
                content={({ active, payload }) => (
                  <DayTooltip day={active ? (payload?.[0]?.payload as DaySales | undefined) : undefined} />
                )}
              />
              <Bar dataKey="orders" radius={[3, 3, 0, 0]}>
                {days.map((day) => (
                  <Cell key={day.date} fill={day.date === peak?.date ? PEAK_COLOR : DAY_COLOR} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <ul className="sr-only">
        {days
          .filter((day) => day.orders > 0)
          .map((day) => (
            <li key={day.date}>
              {formatDate(day.date)}: {countOrders(day.orders)}, {formatCurrency(day.revenue)}
            </li>
          ))}
      </ul>
    </div>
  )
}
