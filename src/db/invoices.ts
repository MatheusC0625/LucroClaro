import type { InvoiceRecord, ProductPhoto } from '../types/invoice'
import type { LucroClaroDatabase } from './database'
import { getDatabase } from './databases'

export function createInvoiceStore(db: LucroClaroDatabase) {
  return {
    async list(): Promise<InvoiceRecord[]> {
      const records = await db.invoices.toArray()
      return records.sort((a, b) => b.savedAt - a.savedAt)
    },

    async save(record: InvoiceRecord): Promise<void> {
      await db.invoices.put(record)
    },

    async remove(orderId: string): Promise<void> {
      await db.invoices.delete(orderId)
    },

    async photos(): Promise<Record<string, string>> {
      const all = await db.photos.toArray()
      return Object.fromEntries(all.map((photo) => [photo.key, photo.image]))
    },

    async savePhoto(photo: ProductPhoto): Promise<void> {
      await db.photos.put(photo)
    },
  }
}

export const invoiceStore = createInvoiceStore(getDatabase('real'))
