import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProductResults } from '../components/analysis/ProductResults'
import { UnregisteredRow } from '../components/products/UnregisteredRow'
import { cardClass, primaryButtonClass, secondaryButtonClass } from '../components/ui/styles'
import { useAnalysis } from '../hooks/useAnalysis'
import { findUnregisteredProducts } from '../services/calculations/catalog'
import { sortProducts } from '../services/calculations/productSort'
import { summarizeProfit } from '../services/calculations/profit'
import { summarizeByProduct } from '../services/calculations/ranking'
import { formatCurrency } from '../services/format/currency'
import { formatDate } from '../services/format/date'
import { describeReportHeadline } from '../services/format/reportMessages'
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

export function AnalysisPage() {
  const notice = useLocation().state as ImportNotice | null
  const { data, saveProduct } = useAnalysis()
  const [openSku, setOpenSku] = useState<string | null>(null)

  if (!data) return <p className="text-slate-600">Carregando...</p>

  if (data.orders.length === 0) {
    return (
      <section className={`${cardClass} max-w-prose`}>
        <h1 className="text-2xl font-bold">Ainda não há o que analisar</h1>
        <p className="mt-2 text-slate-700">Envie o relatório da Shopee e a análise aparece aqui.</p>
        <Link to="/importar" className={`${primaryButtonClass} mt-4 inline-block`}>
          Importar meu relatório
        </Link>
      </section>
    )
  }

  const summary = summarizeProfit(data.orders, data.context)
  const products = sortProducts(summarizeByProduct(data.orders, data.context), 'profit')
  const unregistered = findUnregisteredProducts(data.orders, data.context.products)
  const dates = data.orders.map((order) => order.createdDate).sort()

  const shopeeKept = summary.platformFees + summary.shippingCost
  const waitingForCosts = summary.unknownCostSkus.length > 0
  const tone = waitingForCosts
    ? 'bg-amber-100 text-amber-950'
    : summary.profit < 0
      ? 'bg-red-100 text-red-950'
      : 'bg-emerald-700 text-white'

  return (
    <section className="flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Análise das suas vendas</h1>
        <p className="mt-1 text-slate-600">
          De {formatDate(dates[0])} a {formatDate(dates[dates.length - 1])} · {summary.orderCount}{' '}
          {summary.orderCount === 1 ? 'pedido' : 'pedidos'}
        </p>
        {notice && (
          <p role="status" className="mt-2 text-sm text-emerald-800">
            Arquivo importado: {notice.added} {notice.added === 1 ? 'pedido novo' : 'pedidos novos'}
            {notice.updated > 0 && ` e ${notice.updated} que já estavam guardados`}.
          </p>
        )}
      </div>

      <p role="status" className={`rounded-xl p-6 text-2xl font-bold leading-snug ${tone}`}>
        {describeReportHeadline(summary).replace(/R\$ /g, 'R$\u00a0')}
      </p>

      {unregistered.length > 0 && (
        <section aria-labelledby="analise-custos">
          <h2 id="analise-custos" className="text-lg font-semibold">
            Quanto custa cada produto?
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            Você só precisa informar uma vez. Se o produto tem versões com preços diferentes, use "Tem versões
            diferentes?" na lista mais abaixo.
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {unregistered.map((item) => (
              <UnregisteredRow key={item.sku} item={item} onSave={saveProduct} />
            ))}
          </ul>
        </section>
      )}

      <div className={cardClass}>
        <h2 className="font-semibold">Para onde foi o dinheiro</h2>
        <dl className="mt-2">
          <MoneyLine label="Você vendeu" value={formatCurrency(summary.revenue)} />
          <MoneyLine label="Taxas e frete da Shopee" value={`- ${formatCurrency(shopeeKept)}`} />
          <MoneyLine label="Sobrou depois das taxas" value={formatCurrency(summary.revenue - shopeeKept)} total />
          <MoneyLine label="Custo dos produtos" value={`- ${formatCurrency(summary.productCosts)}`} />
          <MoneyLine label="Custos extras (sacola, etiqueta...)" value={`- ${formatCurrency(summary.extraCosts)}`} />
          <MoneyLine
            label="Lucro"
            value={waitingForCosts ? 'Falta informar custos' : formatCurrency(summary.profit)}
            total
          />
        </dl>
        {data.context.extraCosts.length === 0 && (
          <Link to="/produtos" className="mt-2 inline-block text-sm font-semibold text-emerald-800 underline">
            Adicionar custos extras
          </Link>
        )}
      </div>

      <section aria-labelledby="analise-produtos" className="flex flex-col gap-3">
        <h2 id="analise-produtos" className="text-lg font-semibold">
          Produto por produto
        </h2>
        <ProductResults
          products={products}
          registeredProducts={data.context.products}
          orders={data.orders}
          openSku={openSku}
          onToggle={setOpenSku}
          onSave={saveProduct}
        />
      </section>

      {(notice?.quantityAssumed || (notice?.warnings.length ?? 0) > 0) && (
        <ul className="list-disc rounded-xl bg-amber-50 p-4 pl-8 text-sm text-amber-900">
          {notice?.quantityAssumed && (
            <li>O arquivo não informa a quantidade, então contamos 1 unidade por produto em cada pedido.</li>
          )}
          {notice?.warnings.slice(0, 5).map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-3">
        <Link to="/importar" className={primaryButtonClass}>
          Importar outro arquivo
        </Link>
        <Link to="/comparar" className={secondaryButtonClass}>
          Comparar períodos
        </Link>
      </div>
    </section>
  )
}
