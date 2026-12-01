import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MonthColumn } from '../components/compare/MonthColumn'
import { AnimatedSentence } from '../components/ui/AnimatedSentence'
import { cardClass, primaryButtonClass } from '../components/ui/styles'
import { useOrdersAndCosts } from '../hooks/useOrdersAndCosts'
import {
  buildMonthReport,
  describeIncompleteMonth,
  listMonthsWithSales,
  pickDefaultMonths,
  type Month,
} from '../services/calculations/monthReport'
import { todayISO } from '../services/format/date'
import { describeMonthComparison } from '../services/format/monthMessages'

export function ComparePage() {
  const data = useOrdersAndCosts()
  const [chosenFirst, setFirst] = useState<Month | null>(null)
  const [chosenSecond, setSecond] = useState<Month | null>(null)

  if (!data) return <p className="text-slate-600">Carregando...</p>

  const today = todayISO()
  const months = listMonthsWithSales(data.orders)
  const defaults = pickDefaultMonths(months, today)

  if (!defaults) {
    return (
      <section className={`${cardClass} max-w-prose`}>
        <h1 className="text-2xl font-bold">Comparar meses</h1>
        <p className="mt-2 text-slate-700">Importe um relatório da Shopee para comparar um mês com outro.</p>
        <Link to="/importar" className={`${primaryButtonClass} mt-4 inline-block`}>
          Importar meu relatório
        </Link>
      </section>
    )
  }

  const pick = (chosen: Month | null, fallback: Month) => (chosen && months.includes(chosen) ? chosen : fallback)
  const first = buildMonthReport(data.orders, data.context, pick(chosenFirst, defaults[0]))
  const second = buildMonthReport(data.orders, data.context, pick(chosenSecond, defaults[1]))

  const highestDay = Math.max(...[...first.daily, ...second.daily].map((day) => day.orders), 0)
  const importedData = data.orders.some((order) => order.source === 'spreadsheet')
  const registeredSkus = new Set(data.context.products.map((product) => product.sku))
  const firstWarning = describeIncompleteMonth(first.month, today, importedData)
  const secondWarning = describeIncompleteMonth(second.month, today, importedData)
  const hasWarning = firstWarning !== null || secondWarning !== null

  return (
    <section className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">Comparar meses</h1>
        <p className="mt-1 text-slate-600">Escolha dois meses e veja um ao lado do outro.</p>
      </div>

      {months.length === 1 ? (
        <p className="rounded-xl bg-amber-50 p-4 text-amber-900">
          Por enquanto só há vendas de um mês. Exporte um período maior na Shopee e importe de novo.
        </p>
      ) : (
        <p role="status" className="rounded-xl bg-emerald-700 p-5 text-xl font-bold leading-snug text-white">
          <AnimatedSentence text={describeMonthComparison(first, second)} />
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <MonthColumn
          id="primeiro-mes"
          label="Primeiro mês"
          report={first}
          months={months}
          highestDay={highestDay}
          warning={hasWarning ? (firstWarning ?? '') : null}
          registeredSkus={registeredSkus}
          onChange={setFirst}
        />
        <MonthColumn
          id="segundo-mes"
          label="Segundo mês"
          report={second}
          months={months}
          highestDay={highestDay}
          warning={hasWarning ? (secondWarning ?? '') : null}
          registeredSkus={registeredSkus}
          onChange={setSecond}
        />
      </div>
    </section>
  )
}
