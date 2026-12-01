import type { ProductSummary } from '../calculations/ranking'
import { formatCurrency } from './currency'

export function productLabel(product: Pick<ProductSummary, 'name' | 'versionName'>): string {
  return product.versionName ? `${product.name} (${product.versionName})` : product.name
}

export function describeProductOverview(products: ProductSummary[], losers: ProductSummary[]): string {
  if (products.length === 0) return 'Nenhuma venda neste período.'
  if (losers.length === 0) return 'Todos os produtos deram lucro neste período.'

  const lost = formatCurrency(-losers.reduce((sum, product) => sum + product.profit, 0))

  if (losers.length === 1) {
    return `O produto "${productLabel(losers[0])}" está dando prejuízo: perdeu ${lost} no período. Vale rever o preço ou o custo.`
  }
  const names = losers.map((product) => `"${productLabel(product)}"`).join(', ')
  return `${losers.length} produtos estão dando prejuízo: ${names}. Juntos eles perderam ${lost} no período. Vale rever o preço ou o custo.`
}
