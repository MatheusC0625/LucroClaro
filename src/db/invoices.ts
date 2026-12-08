import { colorFromKey, colorOf, listColors, photoKey, sameColor, variationOf, type PhotoMap } from '../services/invoice/photos'
import type { InvoiceRecord } from '../types/invoice'
import type { LucroClaroDatabase } from './database'
import { getDatabase } from './databases'
import { photoId } from './photoId'

export function createInvoiceStore(db: LucroClaroDatabase, now: () => number = Date.now) {
  async function photos(): Promise<PhotoMap> {
    const all = await db.photos.toArray()
    return Object.fromEntries(all.map((photo) => [photo.key, photo.image]))
  }

  async function removePhoto(name: string, color: string): Promise<void> {
    await db.transaction('rw', db.photos, db.removedInvoices, async () => {
      const matching = (await db.photos.toArray()).filter((photo) => {
        const found = colorFromKey(photo.key, name)
        return found !== null && sameColor(found, color)
      })
      await db.photos.bulkDelete(matching.map((photo) => photo.key))
      await db.removedInvoices.bulkPut(
        matching.filter((photo) => photo.image).map((photo) => ({ orderId: photoId(photo.key), removedAt: now() })),
      )
    })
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

    async remove(orderIds: string[]): Promise<void> {
      await db.transaction('rw', db.invoices, db.removedInvoices, async () => {
        const removedAt = now()
        await db.invoices.bulkDelete(orderIds)
        await db.removedInvoices.bulkPut(orderIds.map((orderId) => ({ orderId, removedAt })))
      })
    },

    photos,
    removePhoto,

    async setPhoto(name: string, color: string, image: string): Promise<void> {
      await removePhoto(name, color)
      const key = photoKey(name, color)
      await db.photos.put({ key, image, savedAt: now() })
      await db.removedInvoices.delete(photoId(key))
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
