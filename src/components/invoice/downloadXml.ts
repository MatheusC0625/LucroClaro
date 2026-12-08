import { invoiceFileName, numberedFileName } from '../../services/invoice/fileName'
import type { FichaOrder } from '../../services/invoice/ficha'
import { createZip } from '../../services/invoice/zip'
import type { InvoiceRecord } from '../../types/invoice'

function save(content: BlobPart, type: string, fileName: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type }))
  link.download = fileName
  link.click()
  URL.revokeObjectURL(link.href)
}

export function downloadXml(record: InvoiceRecord) {
  save(record.xml, 'application/xml', invoiceFileName(record.order.name, record.accessKey))
}

export function downloadAllXml(orders: FichaOrder[], invoices: InvoiceRecord[], day = '') {
  const entries = orders.flatMap((order, index) => {
    const found = invoices.find((invoice) => invoice.orderId === order.id)
    if (!found) return []
    const name = invoiceFileName(found.order.name, found.accessKey)
    return [{ name: numberedFileName(index + 1, orders.length, name), content: found.xml }]
  })
  const now = new Date()
  const pad = (part: number) => String(part).padStart(2, '0')
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

  save(createZip(entries, now) as Uint8Array<ArrayBuffer>, 'application/zip', `notas-${day || today}.zip`)
}
