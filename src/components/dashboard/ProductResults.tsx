import type { CostContext } from '../../services/calculations/profit'
import type { ProductSummary } from '../../services/calculations/ranking'
import { formatCurrency } from '../../services/format/currency'
import type { Order } from '../../types/order'
import type { Product } from '../../types/product'
import { VersionEditor } from '../products/VersionEditor'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { secondaryButtonClass } from '../ui/styles'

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
    <div className={`flex items-center justify-between gap-4 p-4 ${loss ? 'bg-red-50' : ''}`}>
      <div className="min-w-0">
        <p className="font-medium">{product.name}</p>
        {product.versionName && (
          <p className="mt-1 inline-block rounded-full bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-800">
            {product.versionName}
          </p>
        )}
        <p className="text-sm text-slate-600">
          {product.unitsSold} {product.unitsSold === 1 ? 'vendido' : 'vendidos'} · {formatCurrency(product.revenue)} em
          vendas
        </p>
      </div>
      <div className="shrink-0 text-right">
        {hasCost ? (
          <>
            <p className="text-xs text-slate-600">{loss ? 'Prejuízo' : 'Lucro'}</p>
            <p className={`whitespace-nowrap text-lg font-bold ${loss ? 'text-red-700' : 'text-emerald-800'}`}>
              <AnimatedMoney cents={Math.abs(product.profit)} />
            </p>
          </>
        ) : (
          <p className="text-sm font-semibold text-amber-800">Falta o valor de compra</p>
        )}
      </div>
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
    <ul className="flex flex-col gap-3">
      {[...groups].map(([sku, rows]) => {
        const registered = context.products.find((product) => product.sku === sku)
        const open = openSku === sku
        return (
          <li key={sku} id={`produto-${sku}`} className="overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="divide-y divide-slate-100">
              {rows.map((row) => (
                <ResultRow key={row.key} product={row} hasCost={registered !== undefined} />
              ))}
            </div>
            <div className="flex flex-col gap-3 border-t border-slate-100 p-3">
              <div>
                <button
                  type="button"
                  className={secondaryButtonClass}
                  aria-expanded={open}
                  onClick={() => onToggle(open ? null : sku)}
                >
                  {open
                    ? 'Fechar versões'
                    : registered?.versions?.length
                      ? 'Editar versões'
                      : 'Tem versões diferentes?'}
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
