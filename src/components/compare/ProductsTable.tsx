import type { ProductSummary } from '../../services/calculations/ranking'
import { formatCurrency } from '../../services/format/currency'
import { productLabel } from '../../services/format/productMessages'

const headCell = 'py-2 text-right font-semibold text-slate-700'

interface ProductsTableProps {
  title: string
  empty: string
  products: ProductSummary[]
  registeredSkus: Set<string>
}

export function ProductsTable({ title, empty, products, registeredSkus }: ProductsTableProps) {
  return (
    <table className="w-full text-sm">
      <caption className="pb-1 text-left font-semibold">{title}</caption>
      <thead className="border-b border-slate-200">
        <tr>
          <th scope="col" className="py-2 text-left font-semibold text-slate-700">Produto</th>
          <th scope="col" className={headCell}>Qtd.</th>
          <th scope="col" className={headCell}>Lucro</th>
        </tr>
      </thead>
      <tbody>
        {products.length === 0 && (
          <tr>
            <td colSpan={3} className="py-2 text-slate-600">{empty}</td>
          </tr>
        )}
        {products.map((product) => (
          <tr key={product.key} className="border-b border-slate-100 last:border-0">
            <td className="py-2 pr-2">{productLabel(product)}</td>
            <td className="py-2 pl-2 text-right">{product.unitsSold}</td>
            <td
              className={`whitespace-nowrap py-2 pl-3 text-right font-semibold ${
                !registeredSkus.has(product.sku) ? 'text-amber-800' : product.profit < 0 ? 'text-red-700' : ''
              }`}
            >
              {registeredSkus.has(product.sku) ? formatCurrency(product.profit) : 'Falta custo'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
