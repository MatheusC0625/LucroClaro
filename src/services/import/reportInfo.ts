import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import type { ReportInfo, ReportKind, ReportSpan, ReportsByKind } from '../../types/report'
import { daysBetween, formatDate, isValidISODate } from '../format/date'
import type { ColumnMapping } from './columns'

const MONTH_MIN_DAYS = 25

const scopeLabels: Record<string, string> = {
  toship: 'a enviar',
  all: 'todos os pedidos',
  unpaid: 'não pagos',
  shipping: 'enviados',
  completed: 'concluídos',
  cancelled: 'cancelados',
  canceled: 'cancelados',
}

export interface FileNameInfo {
  kind: ReportKind | null
  scope: string | null
  start: ISODate | null
  end: ISODate | null
}

function toISO(compact: string): ISODate | null {
  const text = `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`
  return isValidISODate(text) ? text : null
}

export function parseReportFileName(fileName: string): FileNameInfo {
  const kind: ReportKind | null = /^income/i.test(fileName) ? 'income' : /^order/i.test(fileName) ? 'orders' : null
  const scopeToken = kind === 'orders' ? /^order\.([a-z]+)\./i.exec(fileName)?.[1].toLowerCase() : undefined
  const range = /(\d{8})_(\d{8})/.exec(fileName)

  return {
    kind,
    scope: scopeToken ? (scopeLabels[scopeToken] ?? null) : null,
    start: range ? toISO(range[1]) : null,
    end: range ? toISO(range[2]) : null,
  }
}

function classifySpan(start: ISODate, end: ISODate): ReportSpan {
  const days = daysBetween(start, end) + 1
  if (days <= 1) return 'day'
  return days >= MONTH_MIN_DAYS ? 'month' : 'period'
}

interface DescribeInput {
  fileName: string
  mapping: ColumnMapping
  orders: Order[]
  today: ISODate
  now?: number
}

export function describeReport({ fileName, mapping, orders, today, now }: DescribeInput): ReportInfo | null {
  if (orders.length === 0) return null

  const dates = orders.map((order) => order.createdDate).sort()
  const named = parseReportFileName(fileName)
  const kind = named.kind ?? (mapping.netAmount !== undefined ? 'income' : 'orders')
  const hasRange = named.start !== null && named.end !== null && named.start <= named.end
  const start = hasRange ? (named.start as ISODate) : dates[0]
  const end = hasRange ? (named.end as ISODate) : dates[dates.length - 1]

  return {
    kind,
    scope: named.scope,
    start,
    end,
    span: classifySpan(start, end),
    orderCount: orders.length,
    firstOrderDate: dates[0],
    lastOrderDate: dates[dates.length - 1],
    importedOn: today,
    importedAt: now,
  }
}

const spanLabels: Record<ReportSpan, string> = { day: 'do dia', period: 'do período', month: 'mensal' }

function formatRange(start: ISODate, end: ISODate): string {
  return start === end ? formatDate(start) : `${formatDate(start)} a ${formatDate(end)}`
}

export function describeReportSummary(info: ReportInfo): string {
  const name =
    info.kind === 'income'
      ? 'Relatório Minha Renda'
      : `Relatório de Pedidos${info.scope ? ` (${info.scope})` : ''}`
  const count = `${info.orderCount} ${info.orderCount === 1 ? 'pedido' : 'pedidos'}`
  const content =
    info.firstOrderDate === info.lastOrderDate
      ? `${count}, ${info.orderCount === 1 ? '' : 'todos '}de ${formatDate(info.firstOrderDate)}`
      : `${count}, de ${formatRange(info.firstOrderDate, info.lastOrderDate)}`

  return `${name} ${spanLabels[info.span]}, ${formatRange(info.start, info.end)}: ${content}.`
}

export function describeDataFreshness(reports: ReportsByKind): string | null {
  const parts = (['income', 'orders'] as const).flatMap((kind) => {
    const info = reports[kind]
    if (!info) return []
    const label = kind === 'income' ? 'Minha Renda' : `Pedidos${info.scope ? ` (${info.scope})` : ''}`
    return [`${label}: ${formatRange(info.start, info.end)}`]
  })

  return parts.length === 0 ? null : `Relatórios importados: ${parts.join(' · ')}.`
}

export function isDailyReport(info: ReportInfo): boolean {
  return info.span === 'day' || (info.kind === 'orders' && info.firstOrderDate === info.lastOrderDate)
}

export function pickDefaultView(reports: ReportsByKind): 'day' | 'month' {
  const latest = Object.values(reports)
    .filter((info): info is ReportInfo => info !== undefined)
    .sort(
      (a, b) =>
        (b.importedAt ?? 0) - (a.importedAt ?? 0) ||
        b.importedOn.localeCompare(a.importedOn) ||
        (a.kind === 'income' ? -1 : 1),
    )[0]

  return latest && isDailyReport(latest) ? 'day' : 'month'
}
