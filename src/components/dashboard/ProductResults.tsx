import type { CostContext } from '../../services/calculations/profit'
import type { ProductSummary } from '../../services/calculations/ranking'
import { formatCurrency } from '../../services/format/currency'
import { productLabel } from '../../services/format/productMessages'
import type { Order } from '../../types/order'
import type { Product } from '../../types/product'
import { VersionEditor } from '../products/VersionEditor'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { ProgressBar } from '../ui/ProgressBar'
import { linkClass } from '../ui/styles'

interface ProductResultsProps {
  products: ProductSummary[]
  context: CostContext
  orders: Order[]
  openSku: string | null
  onToggle: (sku: string | null) => void
  onSave: (product: Product) => void
}

function ResultRow({ product, hasCost }: { product: ProductSummary; hasCost: boolean }) {
  const loss = hasCost && product.profit < 0

  return (
    <div className="py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium">{product.name}</p>
          {product.versionName && (
            <p className="mt-1 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-800">
              {product.versionName}
            </p>
          )}
        </div>
        {hasCost ? (
          <p className="shrink-0 text-right">
            <span className="block text-xs text-slate-600">{loss ? 'Prejuízo' : 'Lucro'}</span>
            <span className={`whitespace-nowrap font-semibold ${loss ? 'text-red-700' : ''}`}>
              <AnimatedMoney cents={Math.abs(product.profit)} />
            </span>
          </p>
        ) : (
          <p className="shrink-0 text-sm font-semibold text-amber-800">Falta o valor de compra</p>
        )}
      </div>
      {hasCost && !loss && product.revenue > 0 && (
        <div className="mt-2">
          <ProgressBar
            ratio={product.profit / product.revenue}
            label={`Quanto das vendas de ${productLabel(product)} virou lucro`}
          />
        </div>
      )}
      <p className="mt-1.5 flex justify-between gap-3 text-xs text-slate-600">
        <span>
          {product.unitsSold} {product.unitsSold === 1 ? 'vendido' : 'vendidos'}
        </span>
        <span>{formatCurrency(product.revenue)} em vendas</span>
      </p>
    </div>
  )
}

export function ProductResults({
  products,
  context,
  orders,
  openSku,
  onToggle,
  onSave,
}: ProductResultsProps) {
  const groups = new Map<string, ProductSummary[]>()
  for (const product of products) {
    groups.set(product.sku, [...(groups.get(product.sku) ?? []), product])
  }

  return (
    <ul className="divide-y divide-slate-200 border-y border-slate-200">
      {[...groups].map(([sku, rows]) => {
        const registered = context.products.find((product) => product.sku === sku)
        const open = openSku === sku
        return (
          <li key={sku} id={`produto-${sku}`} className="pb-3">
            <div>
              {rows.map((row) => (
                <ResultRow key={row.key} product={row} hasCost={registered !== undefined} />
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <button
                  type="button"
                  className={`text-sm ${linkClass}`}
                  aria-expanded={open}
                  onClick={() => onToggle(open ? null : sku)}
                >
                  {open
                    ? 'Fechar versões'
                    : registered?.versions?.length
                      ? 'Editar versões'
                      : 'Separar versões com preços diferentes'}
                </button>
              </div>
              {open && (
                <VersionEditor
                  sku={sku}
                  name={rows[0].name}
                  product={registered}
                  orders={orders}
                  context={context}
                  onSave={onSave}
                />
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
