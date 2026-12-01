import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProductResults } from '../components/dashboard/ProductResults'
import { ChampionsCard } from '../components/home/ChampionsCard'
import { GoalsCard } from '../components/home/GoalsCard'
import { MeiBlock } from '../components/home/MeiBlock'
import { MoneySplit } from '../components/home/MoneySplit'
import { MonthlyChart } from '../components/home/MonthlyChart'
import { Overview } from '../components/home/Overview'
import { PeriodCard } from '../components/home/PeriodCard'
import { StatBlock, UsageBar } from '../components/home/StatBlock'
import { UnregisteredRow } from '../components/products/UnregisteredRow'
import { AnimatedMoney } from '../components/ui/AnimatedMoney'
import { ChangeBadge } from '../components/ui/ChangeBadge'
import { cardClass, linkClass, primaryButtonClass, secondaryButtonClass } from '../components/ui/styles'
import { useDataMode } from '../hooks/useDataMode'
import { useHomeData } from '../hooks/useHomeData'
import { findUnregisteredProducts } from '../services/calculations/catalog'
import { calculateDifference } from '../services/calculations/comparison'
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
import { buildTrend } from '../services/calculations/trend'
import { describeProfitChange, type ProfitComparison } from '../services/format/dashboardMessages'
import { formatDate } from '../services/format/date'
import { formatMonth } from '../services/format/monthMessages'
import { formatPercent } from '../services/format/percent'
import type { ImportNotice } from '../services/import/autoImport'

export function HomePage() {
  const notice = useLocation().state as ImportNotice | null
  const { today, summary, goal, orders, context, hasOrders, saveGoal, saveProduct } = useHomeData()
  const { isDemo, setMode } = useDataMode()
  const [chosen, setChosen] = useState<Month | null>(null)
  const [chosenBase, setChosenBase] = useState<Month | null>(null)
  const [openSku, setOpenSku] = useState<string | null>(null)

  if (!summary || hasOrders === null) {
    return <p className="text-slate-600">Carregando...</p>
  }

  const months = listMonthsWithSales(orders)

  if (months.length === 0) {
    return (
      <section>
        <h1 className="text-xl font-semibold">Início</h1>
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
  const earlier = months.find((month) => month < selected) ?? months.find((month) => month !== selected) ?? null
  const baseMonth =
    chosenBase && chosenBase !== selected && months.includes(chosenBase) ? chosenBase : earlier
  const report = buildMonthReport(orders, context, selected)
  const trend = buildTrend(orders, context, selected, baseMonth, today)
  const series = buildMonthlySeries(orders, context)
  const isCurrentMonth = selected === today.slice(0, 7)

  const comparison: ProfitComparison | null =
    baseMonth !== null && trend.baseTotal !== null && trend.baseTotal.orders > 0 && trend.baseProfitKnown
      ? {
          profit: trend.baseTotal.profit,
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
  const bestMonthOrders = Math.max(...series.map((point) => point.orders), report.summary.orderCount)
  const week = getWeekPeriod(today)

  const change = (current: number, base: number | undefined) =>
    base === undefined ? null : calculateDifference(current, base).percent

  return (
    <section className="flex flex-col gap-10">
      <div>
        <h1 className="text-xl font-semibold">Resumo de {formatMonth(selected)}</h1>
        {warning && <p className="mt-1 text-sm text-slate-600">{warning}</p>}
        {notice && (
          <p role="status" className="mt-2 text-sm font-medium text-brand-700">
            Arquivo importado: {notice.added} {notice.added === 1 ? 'pedido novo' : 'pedidos novos'}
            {notice.updated > 0 && ` e ${notice.updated} que já estavam guardados`}.
          </p>
        )}
      </div>

      <div className="grid gap-x-10 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        <StatBlock
          title={waitingForCosts ? 'Sobrou depois das taxas' : loss ? 'Prejuízo' : 'Lucro'}
          badge={
            comparison && !waitingForCosts ? (
              <ChangeBadge percent={change(report.summary.profit, comparison.profit)} />
            ) : null
          }
          value={
            <span className={loss ? 'text-red-700' : ''}>
              <AnimatedMoney cents={headline} />
            </span>
          }
          caption="no mês"
          footnote={
            waitingForCosts
              ? `Informe o valor de compra ${missing === 1 ? 'do produto' : `dos ${missing} produtos`} abaixo para ver o lucro.`
              : describeProfitChange(report.summary.profit, comparison)
          }
        >
          {!waitingForCosts && report.summary.margin !== null && (
            <UsageBar
              label="Virou lucro"
              value={formatPercent(report.summary.margin)}
              total="das vendas"
              ratio={report.summary.margin}
            />
          )}
          <UsageBar
            label="Dias com venda"
            value={String(report.daysWithSales)}
            total={String(report.daily.length)}
            ratio={report.daysWithSales / report.daily.length}
          />
          <UsageBar
            label="Pedidos x melhor mês"
            value={String(report.summary.orderCount)}
            total={String(bestMonthOrders)}
            ratio={report.summary.orderCount / bestMonthOrders}
          />
        </StatBlock>

        <StatBlock
          title="Vendas"
          badge={<ChangeBadge percent={change(trend.total.revenue, trend.baseTotal?.revenue)} />}
          value={<AnimatedMoney cents={report.summary.revenue} />}
          caption={`em ${report.summary.orderCount} ${report.summary.orderCount === 1 ? 'pedido' : 'pedidos'}`}
          footnote={
            <Link to="/produtos?aba=extras" className={linkClass}>
              {context.extraCosts.length === 0 ? 'Adicionar custos extras' : 'Ajustar custos extras'}
            </Link>
          }
        >
          <MoneySplit summary={report.summary} />
        </StatBlock>

        <MeiBlock />
      </div>

      {unregistered.length > 0 && (
        <section aria-labelledby="inicio-custos">
          <h2 id="inicio-custos" className="text-lg font-semibold">
            Quanto você pagou em cada produto?
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Você só precisa informar uma vez. Se o produto tem versões com preços diferentes, use "Tem versões
            diferentes?" na lista de produtos.
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {unregistered.map((item) => (
              <UnregisteredRow key={item.sku} item={item} onSave={saveProduct} />
            ))}
          </ul>
        </section>
      )}

      <Overview
        trend={trend}
        months={months}
        selected={selected}
        baseMonth={baseMonth}
        onSelect={setChosen}
        onCompare={setChosenBase}
      />

      <MonthlyChart series={series} selected={selected} onSelect={setChosen} />

      <div className="grid items-start gap-10 border-t border-slate-200 pt-8 xl:grid-cols-2">
        <section aria-labelledby="inicio-produtos" className="flex flex-col gap-3">
          <h2 id="inicio-produtos" className="text-xl font-semibold">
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

          <GoalsCard goal={goal} dailyGoal={summary.dailyGoal} monthlyGoal={summary.monthlyGoal} onSave={saveGoal} />
        </div>
      </div>

      {(report.summary.estimatedOrderCount > 0 || notice?.quantityAssumed || (notice?.warnings.length ?? 0) > 0) && (
        <ul className="flex flex-col gap-1 text-sm text-slate-600">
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
