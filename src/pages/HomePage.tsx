import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProductResults } from '../components/dashboard/ProductResults'
import { ChampionsCard } from '../components/home/ChampionsCard'
import { GoalsCard } from '../components/home/GoalsCard'
import { Greeting } from '../components/home/Greeting'
import { LifetimeTab } from '../components/home/LifetimeTab'
import { MeiBlock } from '../components/home/MeiBlock'
import { MobileSummary, type SummaryNote } from '../components/home/MobileSummary'
import { MonthMath } from '../components/home/MonthMath'
import { PeriodChart } from '../components/home/PeriodChart'
import { PeriodCard } from '../components/home/PeriodCard'
import { StatBlock } from '../components/home/StatBlock'
import { UnregisteredRow } from '../components/products/UnregisteredRow'
import { AnimatedMoney } from '../components/ui/AnimatedMoney'
import { Tabs } from '../components/ui/Tabs'
import {
  cardClass,
  inputClass,
  linkClass,
  primaryButtonClass,
  secondaryButtonClass,
  sectionTitleClass,
} from '../components/ui/styles'
import { useDataMode } from '../hooks/useDataMode'
import { useHomeData } from '../hooks/useHomeData'
import { useView } from '../hooks/useView'
import { findUnregisteredProducts } from '../services/calculations/catalog'
import {
  buildDailySeries,
  buildDayReport,
  listDaysWithSales,
  type PeriodPoint,
} from '../services/calculations/dayReport'
import {
  isTooEarlyToCompare,
  MIN_DAYS_TO_COMPARE,
  summarizeComparisonMonth,
} from '../services/calculations/monthComparison'
import { buildMonthlySeries } from '../services/calculations/monthlySeries'
import {
  buildMonthReport,
  describeIncompleteMonth,
  listMonthsWithSales,
  type Month,
} from '../services/calculations/monthReport'
import { getWeekPeriod } from '../services/calculations/periods'
import { sortProducts } from '../services/calculations/productSort'
import { findChampions } from '../services/calculations/ranking'
import { describeMargin, describeProfitChange, type ProfitComparison } from '../services/format/dashboardMessages'
import { formatDate } from '../services/format/date'
import { formatMonth } from '../services/format/monthMessages'
import type { ImportNotice } from '../services/import/autoImport'
import { describeDataFreshness } from '../services/import/reportInfo'
import type { ISODate } from '../types/period'


export function HomePage() {
  const notice = useLocation().state as ImportNotice | null
  const { today, summary, goal, orders, context, reports, hasOrders, saveGoal, saveProduct } = useHomeData()
  const { isDemo, setMode } = useDataMode()
  const { view } = useView()
  const [chosen, setChosen] = useState<Month | null>(null)
  const [chosenDay, setChosenDay] = useState<ISODate | null>(null)
  const [openSku, setOpenSku] = useState<string | null>(null)
  const [tab, setTab] = useState('geral')

  if (!summary || hasOrders === null) {
    return <p className="text-slate-600">Carregando...</p>
  }

  const months = listMonthsWithSales(orders)

  if (months.length === 0) {
    return (
      <section>
        <Greeting />
        <div className={`${cardClass} mt-6 max-w-prose`}>
          <p className="text-slate-700">Envie o relatório da Shopee e veja quanto a sua loja lucrou.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link to="/importar" className={primaryButtonClass}>
              Importar meu relatório
            </Link>
            {!isDemo && (
              <button type="button" className={secondaryButtonClass} onClick={() => setMode('demo')}>
                Ver a demonstração
              </button>
            )}
          </div>
        </div>
      </section>
    )
  }

  const days = listDaysWithSales(orders)
  const isDay = view === 'day'
  const selectedMonth = chosen && months.includes(chosen) ? chosen : months[0]
  const selectedDay = chosenDay && days.includes(chosenDay) ? chosenDay : days[0]
  const selected = isDay ? selectedDay : selectedMonth
  const report = isDay
    ? buildDayReport(orders, context, selectedDay)
    : buildMonthReport(orders, context, selectedMonth)
  const isToday = isDay && selectedDay === today
  const when = isDay ? (isToday ? 'hoje' : `em ${formatDate(selectedDay)}`) : `em ${formatMonth(selectedMonth)}`
  const unitName = isDay ? 'dia' : 'mês'

  let comparison: ProfitComparison | null = null
  let holdNote: string | null = null
  if (isDay) {
    const baseDay = days.find((day) => day < selectedDay)
    const base = baseDay ? buildDayReport(orders, context, baseDay).summary : null
    if (baseDay && base && base.orderCount > 0 && base.unknownCostSkus.length === 0) {
      comparison = { profit: base.profit, label: `em ${formatDate(baseDay)}` }
    }
    if (isToday) holdNote = 'O dia ainda não acabou. A comparação com o dia anterior fica para amanhã.'
  } else {
    const baseMonth = months.find((month) => month < selectedMonth) ?? null
    const base =
      baseMonth === null ? null : summarizeComparisonMonth(orders, context, selectedMonth, baseMonth, today)
    if (baseMonth !== null && base !== null && base.orderCount > 0 && base.unknownCostSkus.length === 0) {
      comparison = {
        profit: base.profit,
        label:
          selectedMonth === today.slice(0, 7)
            ? `no mesmo período de ${formatMonth(baseMonth)}`
            : `em ${formatMonth(baseMonth)}`,
      }
    }
    if (isTooEarlyToCompare(selectedMonth, today)) {
      holdNote = `O mês acabou de começar. A comparação aparece a partir do dia ${MIN_DAYS_TO_COMPARE}.`
    }
  }

  const series: PeriodPoint[] = isDay
    ? buildDailySeries(orders, context, days[0])
    : buildMonthlySeries(orders, context).map((point) => ({
        id: point.month,
        orders: point.orders,
        revenue: point.revenue,
        profit: point.profit,
      }))
  const partialId = isDay ? today : today.slice(0, 7)

  const importedData = orders.some((order) => order.source === 'spreadsheet')
  const warning = isDay
    ? isToday
      ? 'Dia ainda em andamento.'
      : null
    : describeIncompleteMonth(selectedMonth, today, importedData)
  const unregistered = findUnregisteredProducts(orders, context.products)
  const waitingForCosts = report.summary.unknownCostSkus.length > 0
  const missing = report.summary.unknownCostSkus.length
  const loss = !waitingForCosts && report.summary.profit < 0
  const shopeeKept = report.summary.platformFees + report.summary.shippingCost
  const headline = waitingForCosts ? report.summary.revenue - shopeeKept : Math.abs(report.summary.profit)
  const week = getWeekPeriod(today)

  const difference = comparison ? report.summary.profit - comparison.profit : 0

  const discounts = waitingForCosts ? shopeeKept : report.summary.revenue - report.summary.profit
  const orderWord = report.summary.orderCount === 1 ? 'pedido' : 'pedidos'
  const freshness = describeDataFreshness(reports)
  const profitTitle = waitingForCosts ? 'Sobrou depois das taxas' : loss ? 'Prejuízo' : 'Lucro'
  const profitNote: SummaryNote | null = waitingForCosts
    ? {
        text: `Informe o valor de compra ${missing === 1 ? 'do produto' : `dos ${missing} produtos`} para ver o lucro.`,
        tone: 'neutral',
      }
    : !comparison
      ? null
      : holdNote
        ? { text: holdNote, tone: 'neutral' }
        : { text: describeProfitChange(report.summary.profit, comparison), tone: difference < 0 ? 'bad' : 'good' }

  const overview = (
    <div className="flex flex-col gap-4">
      {unregistered.length > 0 && (
        <section aria-labelledby="inicio-custos">
          <h2 id="inicio-custos" className={sectionTitleClass}>
            Quanto você pagou em cada produto?
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Você só precisa informar uma vez. Se o produto tem versões com preços diferentes, use "Separar versões com
            preços diferentes" na aba Produtos.
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {unregistered.map((item) => (
              <UnregisteredRow key={item.sku} item={item} onSave={saveProduct} />
            ))}
          </ul>
        </section>
      )}

      <MobileSummary
        title={profitTitle}
        cents={headline}
        loss={loss}
        note={profitNote}
        margin={waitingForCosts ? null : report.summary.margin}
        revenue={report.summary.revenue}
        discounts={discounts}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatBlock title={profitTitle} icon="wallet" className="hidden md:flex">
          <p className={`text-2xl font-bold ${loss ? 'text-red-700' : ''}`}>
            <AnimatedMoney cents={headline} />
          </p>
          {waitingForCosts && (
            <p className="text-sm text-slate-600">
              Informe o valor de compra {missing === 1 ? 'do produto' : `dos ${missing} produtos`} para ver o lucro.
            </p>
          )}
          {!waitingForCosts && comparison && holdNote && <p className="text-sm text-slate-600">{holdNote}</p>}
          {!waitingForCosts && comparison && !holdNote && (
            <p className={`text-sm ${difference < 0 ? 'text-red-800' : 'text-green-800'}`}>
              {difference !== 0 && <span aria-hidden="true">{difference > 0 ? '↑ ' : '↓ '}</span>}
              {describeProfitChange(report.summary.profit, comparison)}
            </p>
          )}
        </StatBlock>

        <StatBlock title="Vendas" icon="cart" className="hidden md:flex">
          <p className="text-2xl font-bold">
            <AnimatedMoney cents={report.summary.revenue} />
          </p>
          <p className="text-sm text-slate-600">
            {report.summary.orderCount} {orderWord} {isDay ? when : 'no mês'}.
          </p>
        </StatBlock>

        <StatBlock title="Descontos" icon="receipt" className="hidden md:flex">
          <p className="text-2xl font-bold">
            <AnimatedMoney cents={discounts} />
          </p>
          <p className="text-sm text-slate-600">
            {waitingForCosts ? 'Só taxas e frete, por enquanto.' : 'Taxas, compra dos produtos e custos extras.'}
          </p>
        </StatBlock>

        <MeiBlock />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <PeriodChart
          series={series}
          selected={selected}
          partialId={partialId}
          unit={isDay ? 'day' : 'month'}
          onSelect={isDay ? setChosenDay : setChosen}
        />

        <section aria-labelledby="inicio-conta" className={`${cardClass} flex flex-col gap-4`}>
          <div>
            <h2 id="inicio-conta" className={sectionTitleClass}>
              A conta do {unitName}
            </h2>
            <p className="text-sm text-slate-600">
              {report.summary.orderCount} {orderWord} {when}.
            </p>
          </div>
          <MonthMath summary={report.summary} />
          {!waitingForCosts && report.summary.margin !== null && (
            <p className="text-sm text-slate-700">{describeMargin(report.summary.margin)}</p>
          )}
          <Link to="/produtos?aba=extras" className={`self-start text-sm ${linkClass}`}>
            {context.extraCosts.length === 0 ? 'Adicionar custos extras' : 'Ajustar custos extras'}
          </Link>
        </section>
      </div>

      {(report.summary.estimatedOrderCount > 0 || notice?.quantityAssumed || (notice?.warnings.length ?? 0) > 0) && (
        <ul className="flex flex-col gap-1 text-sm text-slate-700">
          {report.summary.estimatedOrderCount > 0 && (
            <li>
              O lucro de {report.summary.estimatedOrderCount} pedidos do {unitName} é uma estimativa feita com as taxas
              cadastradas. Pedidos do relatório "Minha Renda" usam o valor real.
            </li>
          )}
          {notice?.quantityAssumed && (
            <li>O arquivo não informa a quantidade, então contamos 1 unidade por produto em cada pedido.</li>
          )}
          {notice?.warnings.slice(0, 5).map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      )}
    </div>
  )

  const products = (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section aria-labelledby="inicio-produtos" className={`${cardClass} flex flex-col gap-3`}>
        <h2 id="inicio-produtos" className={sectionTitleClass}>
          Produtos do {unitName}
        </h2>
        <ProductResults
          products={sortProducts(report.products, 'profit')}
          context={context}
          orders={orders}
          openSku={openSku}
          onToggle={setOpenSku}
          onSave={saveProduct}
        />
      </section>
      <ChampionsCard champions={findChampions(report.products)} period={isDay ? 'dia' : 'mês'} />
    </div>
  )

  const goals = (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <GoalsCard
        goal={goal}
        dailyGoal={summary.dailyGoal}
        monthlyGoal={summary.monthlyGoal}
        today={today}
        importedData={importedData}
        onSave={saveGoal}
      />
      {summary.week.orderCount > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          <PeriodCard title="Hoje" subtitle={formatDate(today)} summary={summary.today} />
          <PeriodCard
            title="Esta semana"
            subtitle={`${formatDate(week.start)} a ${formatDate(week.end)}`}
            summary={summary.week}
          />
        </div>
      )}
    </div>
  )

  return (
    <section className="flex flex-col gap-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Greeting />
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="mes-escolhido" className="sr-only">
              {isDay ? 'Dia em detalhe' : 'Mês em detalhe'}
            </label>
            <select
              id="mes-escolhido"
              className={`${inputClass} !w-auto !text-sm font-medium`}
              value={selected}
              onChange={(event) => (isDay ? setChosenDay(event.target.value) : setChosen(event.target.value))}
            >
              {isDay
                ? days.map((day) => (
                    <option key={day} value={day}>
                      {formatDate(day)}
                      {day === today ? ' (hoje)' : ''}
                    </option>
                  ))
                : months.map((month) => (
                    <option key={month} value={month}>
                      {formatMonth(month)}
                    </option>
                  ))}
            </select>
            <Link to="/importar" className={`hidden md:inline-block ${primaryButtonClass}`}>
              Importar relatório
            </Link>
          </div>
        </div>
        {warning && <p className="mt-1 text-sm text-slate-600">{warning}</p>}
        {freshness && <p className="mt-1 text-sm text-slate-600">{freshness}</p>}
        {notice && (
          <p role="status" className="mt-2 text-sm font-medium text-brand-700">
            Arquivo importado: {notice.added} {notice.added === 1 ? 'pedido novo' : 'pedidos novos'}
            {notice.updated > 0 && ` e ${notice.updated} que já estavam guardados`}.
            {notice.report && ` ${notice.report}`}
          </p>
        )}
      </div>

      <Tabs
        label="Partes do início"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'geral', label: 'Visão geral', content: overview },
          { id: 'do-mes', label: 'Produtos', content: products },
          { id: 'metas', label: 'Metas', content: goals },
          { id: 'total', label: 'Desde o início', content: <LifetimeTab orders={orders} context={context} today={today} /> },
        ]}
      />
    </section>
  )
}
