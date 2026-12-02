import { missingRequiredFields, type ColumnMapping } from './columns'
import type { NormalizeResult } from './normalizeOrders'

export interface ImportNotice {
  added: number
  updated: number
  warnings: string[]
  quantityAssumed: boolean
  report?: string
}

export function canImportAutomatically(mapping: ColumnMapping, result: NormalizeResult | null): boolean {
  return (
    missingRequiredFields(mapping).length === 0 &&
    (mapping.netAmount !== undefined || mapping.status !== undefined) &&
    result !== null &&
    result.orders.length > 0
  )
}
