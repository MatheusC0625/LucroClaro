import type { ProductSummary } from '../../services/calculations/ranking'
import { formatCurrency } from '../../services/format/currency'

interface ProductResultsProps {
  products: ProductSummary[]
  registeredSkus: Set<string>
}

export function ProductResults({ products, registeredSkus }: ProductResultsProps) {
  return (
    <ul className="divide-y divide-slate-100 rounded-xl bg-white shadow-sm">
      {products.map((product) => {
        const hasCost = registeredSkus.has(product.sku)
        const loss = hasCost && product.profit < 0
        return (
          <li key={product.sku} className={`flex items-center justify-between gap-4 p-4 ${loss ? 'bg-red-50' : ''}`}>
            <div className="min-w-0">
              <p className="font-medium">{product.name}</p>
              <p className="text-sm text-slate-600">
                {product.unitsSold} {product.unitsSold === 1 ? 'vendido' : 'vendidos'} ·{' '}
                {formatCurrency(product.revenue)} em vendas
              </p>
            </div>
            <div className="shrink-0 text-right">
              {hasCost ? (
                <>
                  <p className="text-xs text-slate-600">{loss ? 'Prejuízo' : 'Lucro'}</p>
                  <p className={`whitespace-nowrap text-lg font-bold ${loss ? 'text-red-700' : 'text-emerald-800'}`}>
                    {formatCurrency(Math.abs(product.profit))}
                  </p>
                </>
              ) : (
                <p className="text-sm font-semibold text-amber-800">Falta o custo</p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
