import type { FichaOrder } from '../services/invoice/ficha'

export interface InvoiceInfo {
  accessKey: string
  number: string
  series: string
  issuedOn: string
  protocol: string
  authorized: boolean
  recipientDocument: string
  recipientName?: string
  productsTotal?: string
  total: string
}

export interface InvoiceRecord extends InvoiceInfo {
  orderId: string
  order: FichaOrder
  xml: string
  fileName: string
  savedAt: number
}

export interface InvoiceRemoval {
  orderId: string
  removedAt: number
}

export interface ProductPhoto {
  key: string
  image: string
  savedAt?: number
}
