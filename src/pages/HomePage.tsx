import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProductResults } from '../components/dashboard/ProductResults'
import { ChampionsCard } from '../components/home/ChampionsCard'
import { GoalsCard } from '../components/home/GoalsCard'
import { Greeting } from '../components/home/Greeting'
import { MeiBlock } from '../components/home/MeiBlock'
import { MonthMath } from '../components/home/MonthMath'
import { MonthlyChart } from '../components/home/MonthlyChart'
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
import { findUnregisteredProducts } from '../services/calculations/catalog'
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

export function HomePage() {
  const notice = useLocation().state as ImportNotice | null
  const { today, summary, goal, orders, context, reports, hasOrders, saveGoal, saveProduct } = useHomeData()
  const { isDemo, setMode } = useDataMode()
  const [chosen, setChosen] = useState<Month | null>(null)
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

  const selected = chosen && months.includes(chosen) ? chosen : months[0]
  const baseMonth = months.find((month) => month < selected) ?? null
  const report = buildMonthReport(orders, context, selected)
  const base = baseMonth === null ? null : summarizeComparisonMonth(orders, context, selected, baseMonth, today)
  const series = buildMonthlySeries(orders, context)
  const isCurrentMonth = selected === today.slice(0, 7)
  const tooEarly = isTooEarlyToCompare(selected, today)

  const comparison: ProfitComparison | null =
    baseMonth !== null && base !== null && base.orderCount > 0 && base.unknownCostSkus.length === 0
      ? {
          profit: base.profit,
          label: isCurrentMonth
            ? `no mesmo período de ${formatMonth(baseMonth)}`
            : `em ${formatMonth(baseMonth)}`,
        }
      : null

  const importedData = orders.some((order) => order.source === 'spreadsheet')
  const warning = describeIncompleteMonth(selected, today, importedData)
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatBlock title={waitingForCosts ? 'Sobrou depois das taxas' : loss ? 'Prejuízo' : 'Lucro'} icon="wallet">
          <p className={`text-2xl font-bold ${loss ? 'text-red-700' : ''}`}>
            <AnimatedMoney cents={headline} />
          </p>
          {waitingForCosts && (
            <p className="text-sm text-slate-600">
              Informe o valor de compra {missing === 1 ? 'do produto' : `dos ${missing} produtos`} para ver o lucro.
            </p>
          )}
          {!waitingForCosts && comparison && tooEarly && (
            <p className="text-sm text-slate-600">
              O mês acabou de começar. A comparação aparece a partir do dia {MIN_DAYS_TO_COMPARE}.
            </p>
          )}
          {!waitingForCosts && comparison && !tooEarly && (
            <p className={`text-sm ${difference < 0 ? 'text-red-800' : 'text-green-800'}`}>
              {difference !== 0 && <span aria-hidden="true">{difference > 0 ? '↑ ' : '↓ '}</span>}
              {describeProfitChange(report.summary.profit, comparison)}
            </p>
          )}
        </StatBlock>

        <StatBlock title="Vendas" icon="cart">
          <p className="text-2xl font-bold">
            <AnimatedMoney cents={report.summary.revenue} />
          </p>
          <p className="text-sm text-slate-600">
            {report.summary.orderCount} {orderWord} no mês.
          </p>
        </StatBlock>

        <StatBlock title="Descontos" icon="receipt">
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
        <MonthlyChart
          series={series}
          selected={selected}
          currentMonth={today.slice(0, 7)}
          onSelect={setChosen}
        />

        <section aria-labelledby="inicio-conta" className={`${cardClass} flex flex-col gap-4`}>
          <div>
            <h2 id="inicio-conta" className={sectionTitleClass}>
              A conta do mês
            </h2>
            <p className="text-sm text-slate-600">
              {report.summary.orderCount} {orderWord} em {formatMonth(selected)}.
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
              O lucro de {report.summary.estimatedOrderCount} pedidos do mês é uma estimativa feita com as taxas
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
          Produtos do mês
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
      <ChampionsCard champions={findChampions(report.products)} />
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
              Mês em detalhe
            </label>
            <select
              id="mes-escolhido"
              className={`${inputClass} !w-auto !text-sm font-medium`}
              value={selected}
              onChange={(event) => setChosen(event.target.value)}
            >
              {months.map((month) => (
                <option key={month} value={month}>
                  {formatMonth(month)}
                </option>
              ))}
            </select>
            <Link to="/importar" className={primaryButtonClass}>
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
        ]}
      />
    </section>
  )
}
