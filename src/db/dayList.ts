import type { FichaOrder } from '../services/invoice/ficha'
import type { LucroClaroDatabase } from './database'
import { getDatabase } from './databases'

export const LIST_ID = 'ficha'
export const DONE_PREFIX = 'emitida:'

export interface DayList {
  orders: FichaOrder[]
  savedAt: number
}

export function createDayStore(db: LucroClaroDatabase, now: () => number = Date.now) {
  async function put(key: string, data: unknown, savedAt: number) {
    await db.transaction('rw', db.shared, db.removedInvoices, async () => {
      await db.shared.put({ key, data, savedAt })
      await db.removedInvoices.delete(key)
    })
  }

  async function remove(key: string) {
    await db.transaction('rw', db.shared, db.removedInvoices, async () => {
      await db.shared.delete(key)
      await db.removedInvoices.put({ orderId: key, removedAt: now() })
    })
  }

  return {
    async list(): Promise<DayList | null> {
      const record = await db.shared.get(LIST_ID)
      return record ? { orders: record.data as FichaOrder[], savedAt: record.savedAt } : null
    },

    saveList: (orders: FichaOrder[]) => put(LIST_ID, orders, now()),

    clearList: () => remove(LIST_ID),

    async done(): Promise<string[]> {
      const keys = await db.shared.where('key').startsWith(DONE_PREFIX).primaryKeys()
      return keys.map((key) => String(key).slice(DONE_PREFIX.length))
    },

    setDone: (orderId: string, checked: boolean) =>
      checked ? put(DONE_PREFIX + orderId, true, now()) : remove(DONE_PREFIX + orderId),

    async importDone(orderIds: string[]): Promise<void> {
      for (const orderId of orderIds) {
        if (!(await db.shared.get(DONE_PREFIX + orderId))) await put(DONE_PREFIX + orderId, true, 1)
      }
    },
  }
}

export const dayStore = createDayStore(getDatabase('real'))
