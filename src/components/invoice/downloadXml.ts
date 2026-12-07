import { invoiceFileName } from '../../services/invoice/fileName'
import type { InvoiceRecord } from '../../types/invoice'

export function downloadXml(record: InvoiceRecord) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([record.xml], { type: 'application/xml' }))
  link.download = invoiceFileName(record.order.name, record.accessKey)
  link.click()
  URL.revokeObjectURL(link.href)
}
