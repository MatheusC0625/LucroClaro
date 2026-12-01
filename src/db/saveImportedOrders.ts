import type { Order } from '../types/order'
import { getDatabase } from './databases'
import { createRepositories, type SaveOrdersResult } from './repositories'

export function saveImportedOrders(orders: Order[]): Promise<SaveOrdersResult> {
  return createRepositories(getDatabase('real')).saveOrders(orders)
}
