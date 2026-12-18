import { useMemo } from 'react'
import { buildLifetimeReport } from '../../services/calculations/lifetime'
import type { CostContext } from '../../services/calculations/profit'
import { formatCurrency } from '../../services/format/currency'
import { formatDate } from '../../services/format/date'
import { formatMonth, formatShortMonth } from '../../services/format/monthMessages'
import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { cardClass, sectionTitleClass } from '../ui/styles'
import { MonthMath } from './MonthMath'

export function LifetimeTab({ orders, context, today }: { orders: Order[]; context: CostContext; today: ISODate }) {
  const report = useMemo(() => buildLifetimeReport(orders, context), [orders, context])
  if (!report) return null

  const { summary, months, missingMonths, bestMonth } = report
  const waitingForCosts = summary.unknownCostSkus.length > 0
  const loss = !waitingForCosts && summary.profit < 0
  const headline = waitingForCosts ? summary.revenue - summary.platformFees - summary.shippingCost : Math.abs(summary.profit)
  const title = waitingForCosts ? 'Sobrou depois das taxas' : loss ? 'Prejuízo' : 'Lucro'
  const count = months.filter((month) => month.orders > 0).length
  const currentMonth = today.slice(0, 7)

  const notes = [
    `Vale a partir de ${formatDate(report.firstDay)}, o primeiro pedido que está no site. Pedidos de antes não entram.`,
    missingMonths.length > 0
      ? `Não há pedidos importados em ${missingMonths.map(formatShortMonth).reverse().join(', ')}. Se você vendeu nesses meses, importe o relatório deles para o total ficar completo.`
      : null,
    waitingForCosts
      ? `Falta o valor de compra de ${summary.unknownCostSkus.length} ${summary.unknownCostSkus.length === 1 ? 'produto' : 'produtos'}, por isso aparece o que sobrou depois das taxas.`
      : null,
    summary.estimatedOrderCount > 0
      ? `${summary.estimatedOrderCount} ${summary.estimatedOrderCount === 1 ? 'pedido tem' : 'pedidos têm'} o lucro estimado com as taxas cadastradas.`
      : null,
    'O valor de compra de cada produto é o que está cadastrado hoje, também nos meses antigos.',
    'O total não desconta o DAS do MEI nem despesas que não estejam nos custos extras.',
  ].filter((note): note is string => note !== null)

  return (
    <div className="flex flex-col gap-4">
      <section aria-labelledby="total-lucro" className={`${cardClass} flex flex-col gap-1`}>
        <h2 id="total-lucro" className="text-sm font-medium">
          {title} desde o início
        </h2>
        <p className={`text-3xl font-bold ${loss ? 'text-red-700' : ''}`}>
          <AnimatedMoney cents={headline} />
        </p>
        <p className="text-sm text-slate-600">
          {summary.orderCount} {summary.orderCount === 1 ? 'pedido' : 'pedidos'} em {count} {count === 1 ? 'mês' : 'meses'}, de{' '}
          {formatDate(report.firstDay)} a {formatDate(report.lastDay)}.
        </p>
        {bestMonth && <p className="text-sm text-slate-700">Melhor mês: {formatMonth(bestMonth)}.</p>}
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="total-conta" className={`${cardClass} flex flex-col gap-4`}>
          <h2 id="total-conta" className={sectionTitleClass}>
            A conta de tudo
          </h2>
          <MonthMath summary={summary} />
        </section>

        <section aria-labelledby="total-meses" className={`${cardClass} flex flex-col gap-3`}>
          <h2 id="total-meses" className={sectionTitleClass}>
            Mês a mês
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Pedidos, vendas e lucro de cada mês</caption>
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-600">
                  <th scope="col" className="py-2 pr-3 font-medium">Mês</th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">Pedidos</th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">Vendas</th>
                  <th scope="col" className="py-2 text-right font-medium">Lucro</th>
                </tr>
              </thead>
              <tbody>
                {months.map((month) => (
                  <tr key={month.month} className="border-b border-slate-100 last:border-0">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {formatShortMonth(month.month)}
                      {month.month === currentMonth && <span className="font-normal text-slate-600"> (em andamento)</span>}
                    </th>
                    {month.orders === 0 ? (
                      <td colSpan={3} className="py-2 text-right text-slate-600">
                        sem pedidos importados
                      </td>
                    ) : (
                      <>
                        <td className="py-2 pr-3 text-right">{month.orders}</td>
                        <td className="whitespace-nowrap py-2 pr-3 text-right">{formatCurrency(month.revenue)}</td>
                        <td className={`whitespace-nowrap py-2 text-right ${month.profit !== null && month.profit < 0 ? 'text-red-700' : ''}`}>
                          {month.profit === null ? 'falta custo' : formatCurrency(month.profit)}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <ul className="flex flex-col gap-1 text-sm text-slate-700">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  )
}
