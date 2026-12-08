import { colorFromKey, colorOf, listColors, photoKey, sameColor, variationOf, type PhotoMap } from '../services/invoice/photos'
import type { InvoiceRecord, InvoiceRemoval } from '../types/invoice'
import type { LucroClaroDatabase } from './database'
import { getDatabase } from './databases'

export function createInvoiceStore(db: LucroClaroDatabase, now: () => number = Date.now) {
  async function photos(): Promise<PhotoMap> {
    const all = await db.photos.toArray()
    return Object.fromEntries(all.map((photo) => [photo.key, photo.image]))
  }

  async function removePhoto(name: string, color: string): Promise<void> {
    const keys = Object.keys(await photos())
    await db.photos.bulkDelete(
      keys.filter((key) => {
        const found = colorFromKey(key, name)
        return found !== null && sameColor(found, color)
      }),
    )
  }

  return {
    async list(): Promise<InvoiceRecord[]> {
      const records = await db.invoices.toArray()
      return records.sort((a, b) => b.savedAt - a.savedAt)
    },

    async save(record: InvoiceRecord): Promise<void> {
      await db.transaction('rw', db.invoices, db.removedInvoices, async () => {
        await db.invoices.put(record)
        await db.removedInvoices.delete(record.orderId)
      })
    },

    async remove(orderId: string): Promise<void> {
      await db.transaction('rw', db.invoices, db.removedInvoices, async () => {
        await db.invoices.delete(orderId)
        await db.removedInvoices.put({ orderId, removedAt: now() })
      })
    },

    async removals(): Promise<InvoiceRemoval[]> {
      return db.removedInvoices.toArray()
    },

    async forgetRemoval(orderId: string): Promise<void> {
      await db.removedInvoices.delete(orderId)
    },

    async receive(record: InvoiceRecord): Promise<void> {
      await db.transaction('rw', db.invoices, db.removedInvoices, async () => {
        const current = await db.invoices.get(record.orderId)
        const removal = await db.removedInvoices.get(record.orderId)
        if ((current && current.savedAt >= record.savedAt) || (removal && removal.removedAt >= record.savedAt)) return
        await db.invoices.put(record)
      })
    },

    async discard(orderId: string, savedAt: number): Promise<void> {
      await db.transaction('rw', db.invoices, async () => {
        if ((await db.invoices.get(orderId))?.savedAt === savedAt) await db.invoices.delete(orderId)
      })
    },

    photos,
    removePhoto,

    async setPhoto(name: string, color: string, image: string): Promise<void> {
      await removePhoto(name, color)
      await db.photos.put({ key: photoKey(name, color), image })
    },

    async rememberColors(items: { product: string; name: string }[]): Promise<void> {
      const saved = await photos()
      for (const item of items) {
        const color = colorOf(variationOf(item))
        if (!color || listColors(saved, [item.name]).some((entry) => sameColor(entry.color, color))) continue
        const key = photoKey(item.name, color)
        saved[key] = ''
        await db.photos.put({ key, image: '' })
      }
    },
  }
}

export const invoiceStore = createInvoiceStore(getDatabase('real'))
