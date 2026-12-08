import type { InvoiceRecord } from '../../types/invoice'

export function isInvoiceRecord(value: unknown): value is InvoiceRecord {
  const record = value as Partial<InvoiceRecord> | null
  return (
    typeof record?.orderId === 'string' &&
    typeof record.savedAt === 'number' &&
    typeof record.xml === 'string' &&
    typeof record.fileName === 'string' &&
    typeof record.accessKey === 'string' &&
    typeof record.order?.name === 'string' &&
    Array.isArray(record.order.items)
  )
}
