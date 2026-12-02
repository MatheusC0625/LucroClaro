import type { Order } from '../types/order'
import { getDatabase } from './databases'
import { mergeImportedOrders } from '../services/import/mergeOrders'
import { createRepositories, type SaveOrdersResult } from './repositories'

export interface SaveImportedResult extends SaveOrdersResult {
  kept: number
}

export async function saveImportedOrders(orders: Order[]): Promise<SaveImportedResult> {
  const repos = createRepositories(getDatabase('real'))
  const { orders: merged, kept } = mergeImportedOrders(orders, await repos.getOrders())
  return { ...(await repos.saveOrders(merged)), kept }
}
