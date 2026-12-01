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
import {
  cardClass,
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

export function HomePage() {
  const notice = useLocation().state as ImportNotice | null
  const { today, summary, goal, orders, context, hasOrders, saveGoal, saveProduct } = useHomeData()
  const { isDemo, setMode } = useDataMode()
  const [chosen, setChosen] = useState<Month | null>(null)
  const [openSku, setOpenSku] = useState<string | null>(null)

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

  return (
    <section className="flex flex-col gap-10">
      <div>
        <Greeting />
        {notice && (
          <p role="status" className="mt-2 text-sm font-medium text-brand-700">
            Arquivo importado: {notice.added} {notice.added === 1 ? 'pedido novo' : 'pedidos novos'}
            {notice.updated > 0 && ` e ${notice.updated} que já estavam guardados`}.
          </p>
        )}
      </div>

      <section aria-labelledby="inicio-resumo">
        <h2 id="inicio-resumo" className={sectionTitleClass}>
          Resumo de {formatMonth(selected)}
        </h2>
        {warning && <p className="mt-1 text-sm text-slate-600">{warning}</p>}
        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
        <StatBlock title={waitingForCosts ? 'Sobrou depois das taxas' : loss ? 'Prejuízo' : 'Lucro'} icon="box">
          <p className={`text-3xl font-semibold ${loss ? 'text-red-700' : ''}`}>
            <AnimatedMoney cents={headline} />
          </p>
          {waitingForCosts ? (
            <p className="text-sm text-slate-700">
              Informe o valor de compra {missing === 1 ? 'do produto' : `dos ${missing} produtos`} abaixo para ver o
              lucro.
            </p>
          ) : (
            <>
              {comparison && tooEarly && (
                <p className="text-sm text-slate-700">
                  O mês acabou de começar. A comparação aparece a partir do dia {MIN_DAYS_TO_COMPARE}.
                </p>
              )}
              {comparison && !tooEarly && (
                <p className={`text-sm font-medium ${difference < 0 ? 'text-red-800' : 'text-green-800'}`}>
                  {difference !== 0 && <span aria-hidden="true">{difference > 0 ? '↑ ' : '↓ '}</span>}
                  {describeProfitChange(report.summary.profit, comparison)}
                </p>
              )}
              {report.summary.margin !== null && (
                <p className="text-sm text-slate-700">{describeMargin(report.summary.margin)}</p>
              )}
            </>
          )}
        </StatBlock>

        <StatBlock title="A conta do mês" icon="list">
          <MonthMath summary={report.summary} />
          <p className="text-sm text-slate-600">
            {report.summary.orderCount} {report.summary.orderCount === 1 ? 'pedido' : 'pedidos'} no mês.
          </p>
          <Link to="/produtos?aba=extras" className={`mt-auto self-start text-sm ${linkClass}`}>
            {context.extraCosts.length === 0 ? 'Adicionar custos extras' : 'Ajustar custos extras'}
          </Link>
        </StatBlock>

        <MeiBlock />
        </div>
      </section>

      {unregistered.length > 0 && (
        <section aria-labelledby="inicio-custos">
          <h2 id="inicio-custos" className={sectionTitleClass}>
            Quanto você pagou em cada produto?
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Você só precisa informar uma vez. Se o produto tem versões com preços diferentes, use "Separar versões com preços diferentes" na
            lista de produtos.
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {unregistered.map((item) => (
              <UnregisteredRow key={item.sku} item={item} onSave={saveProduct} />
            ))}
          </ul>
        </section>
      )}

      <MonthlyChart
        series={series}
        selected={selected}
        currentMonth={today.slice(0, 7)}
        onSelect={setChosen}
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] items-start gap-8">
        <section aria-labelledby="inicio-produtos" className="flex flex-col gap-3">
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

        <div className="flex flex-col gap-4">
          <ChampionsCard champions={findChampions(report.products)} />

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

          <GoalsCard
            goal={goal}
            dailyGoal={summary.dailyGoal}
            monthlyGoal={summary.monthlyGoal}
            today={today}
            importedData={importedData}
            onSave={saveGoal}
          />
        </div>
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
    </section>
  )
}
