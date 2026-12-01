import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProductResults } from '../components/dashboard/ProductResults'
import { ChampionsCard } from '../components/home/ChampionsCard'
import { GoalsCard } from '../components/home/GoalsCard'
import { MonthlyChart } from '../components/home/MonthlyChart'
import { PeriodCard } from '../components/home/PeriodCard'
import { UnregisteredRow } from '../components/products/UnregisteredRow'
import { AnimatedMoney } from '../components/ui/AnimatedMoney'
import { cardClass, primaryButtonClass, secondaryButtonClass } from '../components/ui/styles'
import { useDataMode } from '../hooks/useDataMode'
import { useHomeData } from '../hooks/useHomeData'
import { findUnregisteredProducts } from '../services/calculations/catalog'
import { addMonths, buildMonthlySeries } from '../services/calculations/monthlySeries'
import {
  buildMonthReport,
  describeIncompleteMonth,
  listMonthsWithSales,
  type Month,
} from '../services/calculations/monthReport'
import { getWeekPeriod } from '../services/calculations/periods'
import { sortProducts } from '../services/calculations/productSort'
import { findChampions } from '../services/calculations/ranking'
import { formatCurrency } from '../services/format/currency'
import { describeMonthOverview, type ProfitComparison } from '../services/format/dashboardMessages'
import { formatDate } from '../services/format/date'
import { formatMonth } from '../services/format/monthMessages'
import type { ImportNotice } from '../services/import/autoImport'

function MoneyLine({ label, value, total }: { label: string; value: string; total?: boolean }) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-2 ${total ? 'border-t border-slate-300 font-bold' : 'text-slate-700'}`}
    >
      <dt>{label}</dt>
      <dd className="whitespace-nowrap">{value}</dd>
    </div>
  )
}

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
        <h1 className="text-2xl font-bold">Início</h1>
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
  const report = buildMonthReport(orders, context, selected)
  const previous = buildMonthReport(orders, context, addMonths(selected, -1))
  const isCurrentMonth = selected === today.slice(0, 7)

  const baseline = isCurrentMonth ? summary.previousMonthToDate : previous.summary
  const comparison: ProfitComparison | null =
    baseline.orderCount > 0 && baseline.unknownCostSkus.length === 0
      ? {
          profit: baseline.profit,
          label: isCurrentMonth ? 'no mesmo período do mês passado' : `em ${formatMonth(previous.month)}`,
        }
      : null

  const overview = describeMonthOverview(report, comparison)
  const importedData = orders.some((order) => order.source === 'spreadsheet')
  const warning = describeIncompleteMonth(selected, today, importedData)
  const unregistered = findUnregisteredProducts(orders, context.products)
  const waitingForCosts = report.summary.unknownCostSkus.length > 0
  const shopeeKept = report.summary.platformFees + report.summary.shippingCost
  const week = getWeekPeriod(today)

  const tone = waitingForCosts
    ? 'bg-amber-100 text-amber-950'
    : report.summary.profit < 0
      ? 'bg-red-100 text-red-950'
      : 'bg-emerald-700 text-white'

  return (
    <section className="flex flex-col gap-6">
      <h1 className="sr-only">Início</h1>

      {notice && (
        <p role="status" className="text-sm font-medium text-emerald-800">
          Arquivo importado: {notice.added} {notice.added === 1 ? 'pedido novo' : 'pedidos novos'}
          {notice.updated > 0 && ` e ${notice.updated} que já estavam guardados`}.
        </p>
      )}

      <div className={`rounded-xl p-6 shadow-sm ${tone}`}>
        <p role="status" className="text-2xl font-bold leading-snug md:text-3xl">
          {overview.before}
          {overview.amount !== null && <AnimatedMoney cents={overview.amount} />}
          {overview.after}
        </p>
        {warning && <p className="mt-2 text-sm">{warning}</p>}
      </div>

      <MonthlyChart series={buildMonthlySeries(orders, context)} selected={selected} onSelect={setChosen} />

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

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className={cardClass}>
          <h2 className="font-semibold">Para onde foi o dinheiro em {formatMonth(selected)}</h2>
          <dl className="mt-2">
            <MoneyLine label="Você vendeu" value={formatCurrency(report.summary.revenue)} />
            <MoneyLine label="Taxas e frete da Shopee" value={`- ${formatCurrency(shopeeKept)}`} />
            <MoneyLine label="Sobrou depois das taxas" value={formatCurrency(report.summary.revenue - shopeeKept)} total />
            <MoneyLine label="Compra dos produtos" value={`- ${formatCurrency(report.summary.productCosts)}`} />
            <MoneyLine label="Custos extras (sacola, etiqueta...)" value={`- ${formatCurrency(report.summary.extraCosts)}`} />
            <MoneyLine
              label="Lucro"
              value={waitingForCosts ? 'Falta valor de compra' : formatCurrency(report.summary.profit)}
              total
            />
          </dl>
          {context.extraCosts.length === 0 && (
            <Link to="/produtos" className="mt-2 inline-block text-sm font-semibold text-emerald-800 underline">
              Adicionar custos extras
            </Link>
          )}
        </div>

        <section aria-labelledby="inicio-produtos" className="flex flex-col gap-3">
          <h2 id="inicio-produtos" className="text-lg font-semibold">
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
      </div>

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
