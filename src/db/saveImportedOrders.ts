import type { Order } from '../types/order'
import type { ReportInfo } from '../types/report'
import { getDatabase } from './databases'
import { mergeImportedOrders } from '../services/import/mergeOrders'
import { createRepositories, type SaveOrdersResult } from './repositories'

export interface SaveImportedResult extends SaveOrdersResult {
  kept: number
}

export async function saveImportedOrders(orders: Order[], report: ReportInfo | null): Promise<SaveImportedResult> {
  const repos = createRepositories(getDatabase('real'))
  const { orders: merged, kept } = mergeImportedOrders(orders, await repos.getOrders())
  if (report) await repos.saveReport(report)
  return { ...(await repos.saveOrders(merged)), kept }
}
