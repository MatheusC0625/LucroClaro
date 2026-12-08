import type { FichaOrder } from '../services/invoice/ficha'
import { isInvoiceRecord } from '../services/sync/validate'
import type { Removal, SyncItem } from '../types/shared'
import type { LucroClaroDatabase } from './database'
import { getDatabase } from './databases'
import { DONE_PREFIX, LIST_ID } from './dayList'
import { createInvoiceStore } from './invoices'
import { PHOTO_PREFIX, photoId, photoKeyOf } from './photoId'

const isList = (data: unknown): data is FichaOrder[] =>
  Array.isArray(data) &&
  data.every((order) => typeof order?.id === 'string' && typeof order.name === 'string' && Array.isArray(order.items))

const imageOf = (data: unknown) => {
  const image = (data as { image?: unknown } | null)?.image
  return typeof image === 'string' && image.startsWith('data:image/') ? image : null
}

export function createSyncedStore(db: LucroClaroDatabase) {
  const tables = [db.invoices, db.shared, db.photos, db.removedInvoices]
  const isShared = (id: string) => id === LIST_ID || id.startsWith(DONE_PREFIX)

  async function savedAtOf(id: string): Promise<number | null> {
    if (id.startsWith(PHOTO_PREFIX)) {
      const photo = await db.photos.get(photoKeyOf(id))
      return photo?.image ? (photo.savedAt ?? 1) : null
    }
    const record = isShared(id) ? await db.shared.get(id) : await db.invoices.get(id)
    return record?.savedAt ?? null
  }

  async function store(item: SyncItem): Promise<boolean> {
    const { id, savedAt, data } = item
    if (id.startsWith(PHOTO_PREFIX)) {
      const image = imageOf(data)
      if (!image) return false
      await db.photos.put({ key: photoKeyOf(id), image, savedAt })
    } else if (isShared(id)) {
      if (id === LIST_ID ? !isList(data) : data !== true) return false
      await db.shared.put({ key: id, data, savedAt })
    } else {
      if (!isInvoiceRecord(data) || data.orderId !== id) return false
      await db.invoices.put(data)
    }
    return true
  }

  return {
    async list(): Promise<SyncItem[]> {
      const [invoices, shared, photos] = await Promise.all([
        db.invoices.toArray(),
        db.shared.toArray(),
        db.photos.toArray(),
      ])
      return [
        ...invoices.map((record) => ({ id: record.orderId, savedAt: record.savedAt, data: record })),
        ...shared.map((record) => ({ id: record.key, savedAt: record.savedAt, data: record.data })),
        ...photos
          .filter((photo) => photo.image)
          .map((photo) => ({ id: photoId(photo.key), savedAt: photo.savedAt ?? 1, data: { image: photo.image } })),
      ]
    },

    async removals(): Promise<Removal[]> {
      const removals = await db.removedInvoices.toArray()
      return removals.map((removal) => ({ id: removal.orderId, removedAt: removal.removedAt }))
    },

    async forgetRemoval(id: string): Promise<void> {
      await db.removedInvoices.delete(id)
    },

    async receive(item: SyncItem): Promise<boolean> {
      const accepted = await db.transaction('rw', tables, async () => {
        const current = await savedAtOf(item.id)
        const removal = await db.removedInvoices.get(item.id)
        if ((current !== null && current >= item.savedAt) || (removal && removal.removedAt >= item.savedAt)) return false
        return store(item)
      })
      if (accepted && item.id === LIST_ID) {
        await createInvoiceStore(db).rememberColors((item.data as FichaOrder[]).flatMap((order) => order.items))
      }
      return accepted
    },

    async discard(id: string, savedAt: number): Promise<void> {
      await db.transaction('rw', tables, async () => {
        if ((await savedAtOf(id)) !== savedAt) return
        if (id.startsWith(PHOTO_PREFIX)) await db.photos.delete(photoKeyOf(id))
        else if (isShared(id)) await db.shared.delete(id)
        else await db.invoices.delete(id)
      })
    },
  }
}

export const syncedStore = createSyncedStore(getDatabase('real'))
