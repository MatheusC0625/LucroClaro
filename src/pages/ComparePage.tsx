import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DayColumn } from '../components/compare/DayColumn'
import { MonthColumn } from '../components/compare/MonthColumn'
import { AnimatedSentence } from '../components/ui/AnimatedSentence'
import { cardClass, noticeClass, primaryButtonClass } from '../components/ui/styles'
import { useOrdersAndCosts } from '../hooks/useOrdersAndCosts'
import { useView } from '../hooks/useView'
import { buildDayReport, listDaysWithSales } from '../services/calculations/dayReport'
import {
  buildMonthReport,
  describeIncompleteMonth,
  listMonthsWithSales,
  pickDefaultMonths,
  type Month,
} from '../services/calculations/monthReport'
import { todayISO } from '../services/format/date'
import { describeDayComparison, describeMonthComparison } from '../services/format/monthMessages'
import type { ISODate } from '../types/period'
import { PageHeader } from '../components/ui/PageHeader'

function CompareMonths() {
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
        <h1 className="text-2xl font-normal tracking-tight">Comparar meses</h1>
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
      <PageHeader title="Comparar meses">
        Escolha dois meses e veja um ao lado do outro.
      </PageHeader>

      {months.length === 1 ? (
        <p className="rounded-lg bg-amber-50 p-4 text-amber-900">
          Por enquanto só há vendas de um mês. Exporte um período maior na Shopee e importe de novo.
        </p>
      ) : (
        <p role="status" className={noticeClass}>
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

function CompareDays() {
  const data = useOrdersAndCosts()
  const [chosenFirst, setFirst] = useState<ISODate | null>(null)
  const [chosenSecond, setSecond] = useState<ISODate | null>(null)

  if (!data) return <p className="text-slate-600">Carregando...</p>

  const today = todayISO()
  const days = listDaysWithSales(data.orders)

  if (days.length === 0) {
    return (
      <section className={`${cardClass} max-w-prose`}>
        <h1 className="text-2xl font-normal tracking-tight">Comparar dias</h1>
        <p className="mt-2 text-slate-700">Importe um relatório da Shopee para comparar um dia com outro.</p>
        <Link to="/importar" className={`${primaryButtonClass} mt-4 inline-block`}>
          Importar meu relatório
        </Link>
      </section>
    )
  }

  const pick = (chosen: ISODate | null, fallback: ISODate) => (chosen && days.includes(chosen) ? chosen : fallback)
  const first = buildDayReport(data.orders, data.context, pick(chosenFirst, days[1] ?? days[0]))
  const second = buildDayReport(data.orders, data.context, pick(chosenSecond, days[0]))
  const registeredSkus = new Set(data.context.products.map((product) => product.sku))

  return (
    <section className="flex flex-col gap-5">
      <PageHeader title="Comparar dias">Escolha dois dias e veja um ao lado do outro.</PageHeader>

      {days.length === 1 ? (
        <p className="rounded-lg bg-amber-50 p-4 text-amber-900">
          Por enquanto só há vendas de um dia. Importe mais relatórios para comparar.
        </p>
      ) : (
        <p role="status" className={noticeClass}>
          <AnimatedSentence text={describeDayComparison(first, second)} />
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <DayColumn
          id="primeiro-dia"
          label="Primeiro dia"
          report={first}
          days={days}
          today={today}
          registeredSkus={registeredSkus}
          onChange={setFirst}
        />
        <DayColumn
          id="segundo-dia"
          label="Segundo dia"
          report={second}
          days={days}
          today={today}
          registeredSkus={registeredSkus}
          onChange={setSecond}
        />
      </div>
    </section>
  )
}

export function ComparePage() {
  const { view } = useView()
  return view === 'day' ? <CompareDays /> : <CompareMonths />
}
