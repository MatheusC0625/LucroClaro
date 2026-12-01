import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProductResults } from '../components/dashboard/ProductResults'
import { ChampionsCard } from '../components/home/ChampionsCard'
import { GoalsCard } from '../components/home/GoalsCard'
import { Greeting } from '../components/home/Greeting'
import { MeiBlock } from '../components/home/MeiBlock'
import { MoneySplit } from '../components/home/MoneySplit'
import { MonthlyChart } from '../components/home/MonthlyChart'
import { OnThisPage } from '../components/home/OnThisPage'
import { PeriodCard } from '../components/home/PeriodCard'
import { StatBlock, UsageBar } from '../components/home/StatBlock'
import { UnregisteredRow } from '../components/products/UnregisteredRow'
import { AnimatedMoney } from '../components/ui/AnimatedMoney'
import { ChangeBadge } from '../components/ui/ChangeBadge'
import {
  cardClass,
  leadClass,
  linkClass,
  primaryButtonClass,
  secondaryButtonClass,
  sectionTitleClass,
} from '../components/ui/styles'
import { useDataMode } from '../hooks/useDataMode'
import { useHomeData } from '../hooks/useHomeData'
import { findUnregisteredProducts } from '../services/calculations/catalog'
import { calculateDifference } from '../services/calculations/comparison'
import { summarizeComparisonMonth } from '../services/calculations/monthComparison'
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
  const bestMonthOrders = Math.max(...series.map((point) => point.orders), report.summary.orderCount)
  const week = getWeekPeriod(today)

  const change = (current: number, base: number | undefined) =>
    base === undefined ? null : calculateDifference(current, base).percent

  return (
    <div className="xl:flex xl:gap-10">
    <section className="flex min-w-0 flex-1 flex-col gap-10">
      <header>
        <p className="mb-1 text-sm text-slate-600">Visão geral</p>
        <Greeting />
        <p className={`mt-4 ${leadClass}`}>
          Veja como foi {formatMonth(selected)}: quanto você vendeu, quanto sobrou e para onde foi o dinheiro.
        </p>
        {warning && <p className="mt-2 text-sm text-slate-600">{warning}</p>}
        {notice && (
          <p role="status" className="mt-2 text-sm font-medium text-brand-700">
            Arquivo importado: {notice.added} {notice.added === 1 ? 'pedido novo' : 'pedidos novos'}
            {notice.updated > 0 && ` e ${notice.updated} que já estavam guardados`}.
          </p>
        )}
      </header>

      <section id="resumo" aria-labelledby="inicio-resumo" className="scroll-mt-20">
        <h2 id="inicio-resumo" className={sectionTitleClass}>
          Resumo de {formatMonth(selected)}
        </h2>
        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
        <StatBlock
          title={waitingForCosts ? 'Sobrou depois das taxas' : loss ? 'Prejuízo' : 'Lucro'}
          icon="box"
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
          icon="compare"
          badge={<ChangeBadge percent={change(report.summary.revenue, base?.revenue)} />}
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
      </section>

      {unregistered.length > 0 && (
        <section id="custos" aria-labelledby="inicio-custos" className="scroll-mt-20">
          <h2 id="inicio-custos" className={sectionTitleClass}>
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

      <MonthlyChart series={series} selected={selected} onSelect={setChosen} />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] items-start gap-8">
        <section id="produtos" aria-labelledby="inicio-produtos" className="flex scroll-mt-20 flex-col gap-3">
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

        <div id="metas" className="flex scroll-mt-20 flex-col gap-4">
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

    <aside className="hidden w-44 shrink-0 xl:block">
      <OnThisPage
        items={[
          { id: 'resumo', label: 'Resumo do mês' },
          ...(unregistered.length > 0 ? [{ id: 'custos', label: 'Valor de compra' }] : []),
          { id: 'mes-a-mes', label: 'Mês a mês' },
          { id: 'produtos', label: 'Produtos do mês' },
          { id: 'metas', label: 'Campeões e metas' },
        ]}
      />
    </aside>
    </div>
  )
}
