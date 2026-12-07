import type { InvoiceRecord } from '../../types/invoice'

export function downloadXml(record: InvoiceRecord) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([record.xml], { type: 'application/xml' }))
  link.download = `${record.accessKey}-nfe.xml`
  link.click()
  URL.revokeObjectURL(link.href)
}
