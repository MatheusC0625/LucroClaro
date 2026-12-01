import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProductResults } from '../components/dashboard/ProductResults'
import { ChampionsCard } from '../components/home/ChampionsCard'
import { GoalsCard } from '../components/home/GoalsCard'
import { Greeting } from '../components/home/Greeting'
import { MeiBlock } from '../components/home/MeiBlock'
import { MonthMath } from '../components/home/MonthMath'
import { MonthlyPanel } from '../components/home/MonthlyPanel'
import { PeriodCard } from '../components/home/PeriodCard'
import { UnregisteredRow } from '../components/products/UnregisteredRow'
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
import { isTooEarlyToCompare, summarizeComparisonMonth } from '../services/calculations/monthComparison'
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
import { formatDate, formatLongDate } from '../services/format/date'
import { formatMonth } from '../services/format/monthMessages'
import type { ImportNotice } from '../services/import/autoImport'

export function HomePage() {
  const notice = useLocation().state as ImportNotice | null
  const { today, summary, goal, orders, context, hasOrders, saveGoal, saveProduct } = useHomeData()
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
  const tooEarly = isTooEarlyToCompare(selected, today)

  const importedData = orders.some((order) => order.source === 'spreadsheet')
  const warning = describeIncompleteMonth(selected, today, importedData)
  const unregistered = findUnregisteredProducts(orders, context.products)
  const week = getWeekPeriod(today)


  const orderWord = report.summary.orderCount === 1 ? 'pedido' : 'pedidos'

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

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
        <MonthlyPanel
          series={series}
          selected={selected}
          currentMonth={today.slice(0, 7)}
          summary={report.summary}
          baseMonth={baseMonth}
          base={base}
          tooEarly={tooEarly}
          onSelect={setChosen}
        />

        <div className="flex flex-col gap-4">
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
            <Link to="/produtos?aba=extras" className={`self-start text-sm ${linkClass}`}>
              {context.extraCosts.length === 0 ? 'Adicionar custos extras' : 'Ajustar custos extras'}
            </Link>
          </section>

          <MeiBlock />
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
        <p className="mt-1 text-sm text-slate-600">
          {formatLongDate(today)} · {report.summary.orderCount} {orderWord} em {formatMonth(selected)}
          {warning && ` · ${warning}`}
        </p>
        {notice && (
          <p role="status" className="mt-2 text-sm font-medium text-brand-700">
            Arquivo importado: {notice.added} {notice.added === 1 ? 'pedido novo' : 'pedidos novos'}
            {notice.updated > 0 && ` e ${notice.updated} que já estavam guardados`}.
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
