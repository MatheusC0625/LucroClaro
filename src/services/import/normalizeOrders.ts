import type { Order, OrderItem, OrderStatus } from '../../types/order'
import type { ISODate } from '../../types/period'
import { parseAmountCell, parseDateCell, parseQuantityCell, parseTextCell } from './cells'
import type { ColumnMapping, ImportField } from './columns'
import { parseOrderStatus } from './orderStatus'

export interface NormalizeResult {
  orders: Order[]
  warnings: string[]
  skippedRows: number
  quantityAssumed: boolean
}

interface OrderDraft {
  date: ISODate
  items: OrderItem[]
  reportedNet: number | null
  statusLabel: string | null
  fees: (number | null)[]
}

const emptyDraft = (date: ISODate): OrderDraft => ({ date, items: [], reportedNet: null, statusLabel: null, fees: [] })

export function normalizeOrders(rows: unknown[][], mapping: ColumnMapping): NormalizeResult {
  const drafts = new Map<string, OrderDraft>()
  const warnings: string[] = []
  let skippedRows = 0

  const read = (row: unknown[], field: ImportField): unknown => {
    const index = mapping[field]
    return index === undefined ? undefined : row[index]
  }

  const hasRowType = mapping.rowType !== undefined
  const hasNet = mapping.netAmount !== undefined
  const hasStatus = mapping.status !== undefined
  const hasFees =
    mapping.commissionFee !== undefined || mapping.serviceFee !== undefined || mapping.transactionFee !== undefined

  for (const row of rows) {
    const orderId = parseTextCell(read(row, 'orderId'))
    if (!orderId) continue

    if (hasRowType) {
      const type = parseTextCell(read(row, 'rowType'))?.toLowerCase()
      if (type === 'order') {
        const draft = drafts.get(orderId) ?? emptyDraft('')
        draft.reportedNet = hasNet ? parseAmountCell(read(row, 'netAmount')) : null
        drafts.set(orderId, draft)
        continue
      }
      if (type !== 'sku') continue
    }

    const date = parseDateCell(read(row, 'createdDate'))
    const total = parseAmountCell(read(row, 'itemTotal'))
    const name = parseTextCell(read(row, 'productName'))
    if (!date || total === null || !name) {
      skippedRows += 1
      continue
    }

    const payout = hasNet ? parseAmountCell(read(row, 'netAmount')) : null
    const item: OrderItem = {
      sku: parseTextCell(read(row, 'sku')) ?? name,
      name,
      quantity: parseQuantityCell(read(row, 'quantity')) ?? 1,
      total,
    }
    if (payout !== null) item.payout = payout

    const feeParts = hasFees
      ? [read(row, 'commissionFee'), read(row, 'serviceFee'), read(row, 'transactionFee')].map(parseAmountCell)
      : []
    const fees = feeParts.some((part) => part !== null)
      ? feeParts.reduce<number>((sum, part) => sum + Math.abs(part ?? 0), 0)
      : null

    const draft = drafts.get(orderId) ?? emptyDraft(date)
    draft.date = draft.date || date
    draft.items.push(item)
    draft.fees.push(fees)
    if (hasStatus && draft.statusLabel === null) draft.statusLabel = parseTextCell(read(row, 'status'))
    drafts.set(orderId, draft)
  }

  const orders: Order[] = []
  const unknownStatuses = new Set<string>()
  let multiItemOrders = 0

  for (const [id, draft] of drafts) {
    if (draft.items.length === 0) {
      warnings.push(`O pedido ${id} não tem nenhum produto e foi ignorado.`)
      continue
    }

    const itemsNet = draft.items.reduce((sum, item) => sum + (item.payout ?? 0), 0)
    const allHavePayout = draft.items.every((item) => item.payout !== undefined)
    if (draft.reportedNet !== null && allHavePayout && Math.abs(itemsNet - draft.reportedNet) > 1) {
      warnings.push(`No pedido ${id}, a soma dos produtos não bate com o total do pedido. Confira o arquivo.`)
    }

    let status: OrderStatus = 'completed'
    if (hasStatus) {
      const parsed = parseOrderStatus(draft.statusLabel)
      if (parsed === null) {
        status = 'pending'
        if (draft.statusLabel) unknownStatuses.add(draft.statusLabel)
      } else {
        status = parsed
      }
    }

    if (!hasNet && hasFees) {
      if (draft.items.length === 1 && draft.fees[0] !== null) {
        draft.items[0].payout = draft.items[0].total - draft.fees[0]
      } else if (draft.items.length > 1) {
        multiItemOrders += 1
      }
    }

    orders.push({
      id,
      createdDate: draft.date,
      status,
      items: draft.items,
      shippingPaidBySeller: 0,
      source: 'spreadsheet',
      settled: hasNet,
    })
  }

  if (multiItemOrders > 0) {
    warnings.push(
      `${multiItemOrders} ${multiItemOrders === 1 ? 'pedido tem' : 'pedidos têm'} mais de um produto e não trazem as taxas de cada um. O lucro ${multiItemOrders === 1 ? 'dele' : 'deles'} usa as taxas cadastradas.`,
    )
  }
  if (unknownStatuses.size > 0) {
    warnings.push(
      `Não reconheci a situação "${[...unknownStatuses].slice(0, 3).join('", "')}". Esses pedidos não entraram nas vendas.`,
    )
  }

  orders.sort((a, b) => a.createdDate.localeCompare(b.createdDate) || a.id.localeCompare(b.id))

  if (skippedRows > 0) {
    warnings.push(`${skippedRows} ${skippedRows === 1 ? 'linha foi ignorada' : 'linhas foram ignoradas'} por data, nome ou valor inválido.`)
  }

  return { orders, warnings, skippedRows, quantityAssumed: mapping.quantity === undefined }
}
