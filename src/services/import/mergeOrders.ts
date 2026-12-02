import type { Order } from '../../types/order'

export interface MergeResult {
  orders: Order[]
  kept: number
}

function hasRealValue(order: Order): boolean {
  return order.settled !== false && order.items.every((item) => item.payout !== undefined)
}

export function mergeImportedOrders(incoming: Order[], existing: Order[]): MergeResult {
  const existingById = new Map(existing.map((order) => [order.id, order]))
  const skuByName = new Map<string, string>()
  for (const order of existing) {
    for (const item of order.items) {
      if (item.sku !== item.name || !skuByName.has(item.name)) skuByName.set(item.name, item.sku)
    }
  }

  const orders: Order[] = []
  let kept = 0

  for (const order of incoming) {
    const before = existingById.get(order.id)
    if (order.settled === false && before && hasRealValue(before)) {
      kept += 1
      continue
    }

    orders.push({
      ...order,
      items: order.items.map((item) => {
        const known = item.sku === item.name ? skuByName.get(item.name) : undefined
        return known ? { ...item, sku: known } : item
      }),
    })
  }

  return { orders, kept }
}
