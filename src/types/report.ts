import type { ISODate } from './period'

export type ReportKind = 'income' | 'orders'

export type ReportSpan = 'day' | 'period' | 'month'

export interface ReportInfo {
  kind: ReportKind
  scope: string | null
  start: ISODate
  end: ISODate
  span: ReportSpan
  orderCount: number
  firstOrderDate: ISODate
  lastOrderDate: ISODate
  importedOn: ISODate
  importedAt?: number
}

export type ReportsByKind = Partial<Record<ReportKind, ReportInfo>>
