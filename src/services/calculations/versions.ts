import type { Cents } from '../../types/money'
import type { Order, OrderItem } from '../../types/order'
import type { Product, ProductVersion } from '../../types/product'

export interface SoldPrice {
  price: Cents
  units: number
}

export interface VersionSales {
  units: number
  lowestPrice: Cents
  highestPrice: Cents
}

export function getUnitPrice(item: OrderItem): Cents {
  return Math.round(item.total / item.quantity)
}

export function pickVersion(
  versions: ProductVersion[] | undefined,
  unitPrice: Cents,
): ProductVersion | undefined {
  let best: ProductVersion | undefined
  for (const version of versions ?? []) {
    if (!best || Math.abs(version.salePrice - unitPrice) < Math.abs(best.salePrice - unitPrice)) {
      best = version
    }
  }
  return best
}

function completedItems(orders: Order[], sku: string): OrderItem[] {
  return orders
    .filter((order) => order.status === 'completed')
    .flatMap((order) => order.items)
    .filter((item) => item.sku === sku)
}

export function findSoldPrices(orders: Order[], sku: string): SoldPrice[] {
  const units = new Map<Cents, number>()
  for (const item of completedItems(orders, sku)) {
    const price = getUnitPrice(item)
    units.set(price, (units.get(price) ?? 0) + item.quantity)
  }
  return [...units].map(([price, count]) => ({ price, units: count })).sort((a, b) => a.price - b.price)
}

export function countSalesByVersion(orders: Order[], product: Product): Map<string, VersionSales> {
  const sales = new Map<string, VersionSales>()
  for (const item of completedItems(orders, product.sku)) {
    const price = getUnitPrice(item)
    const version = pickVersion(product.versions, price)
    if (!version) continue
    const current = sales.get(version.id)
    sales.set(version.id, {
      units: (current?.units ?? 0) + item.quantity,
      lowestPrice: Math.min(current?.lowestPrice ?? price, price),
      highestPrice: Math.max(current?.highestPrice ?? price, price),
    })
  }
  return sales
}
