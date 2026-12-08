import type { InvoiceRecord, InvoiceRemoval } from '../../types/invoice'

export interface CloudInvoiceEntry {
  orderId: string
  savedAt: number
  removed: boolean
}

export interface InvoiceSyncPorts {
  cloud: {
    list: () => Promise<CloudInvoiceEntry[]>
    read: (orderIds: string[]) => Promise<unknown[]>
    save: (records: InvoiceRecord[]) => Promise<void>
    erase: (removals: InvoiceRemoval[]) => Promise<void>
  }
  local: {
    list: () => Promise<InvoiceRecord[]>
    removals: () => Promise<InvoiceRemoval[]>
    receive: (record: InvoiceRecord) => Promise<void>
    discard: (orderId: string, savedAt: number) => Promise<void>
    forgetRemoval: (orderId: string) => Promise<void>
  }
}

const BATCH = 20

function batches<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / BATCH) }, (_, index) =>
    items.slice(index * BATCH, (index + 1) * BATCH),
  )
}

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

export async function syncInvoices({ cloud, local }: InvoiceSyncPorts) {
  const remote = new Map((await cloud.list()).map((entry) => [entry.orderId, entry]))
  const mine = new Map((await local.list()).map((record) => [record.orderId, record]))
  const send: InvoiceRecord[] = []
  const wanted = new Set<string>()
  const erase: InvoiceRemoval[] = []
  const handled: string[] = []
  let discarded = 0

  for (const removal of await local.removals()) {
    const there = remote.get(removal.orderId)
    if (mine.has(removal.orderId) || !there || there.removed || there.savedAt > removal.removedAt) {
      await local.forgetRemoval(removal.orderId)
      continue
    }
    erase.push(removal)
    handled.push(removal.orderId)
  }

  for (const record of mine.values()) {
    const there = remote.get(record.orderId)
    if (!there) {
      send.push(record)
    } else if (there.removed) {
      if (record.savedAt > there.savedAt) {
        send.push(record)
      } else {
        await local.discard(record.orderId, record.savedAt)
        discarded += 1
      }
    } else if (record.savedAt > there.savedAt) {
      send.push(record)
    } else if (record.savedAt < there.savedAt) {
      wanted.add(record.orderId)
    }
  }

  for (const entry of remote.values()) {
    if (!entry.removed && !mine.has(entry.orderId) && !handled.includes(entry.orderId)) wanted.add(entry.orderId)
  }

  for (const group of batches(erase)) {
    await cloud.erase(group)
    for (const removal of group) await local.forgetRemoval(removal.orderId)
  }

  for (const group of batches(send)) await cloud.save(group)

  let received = 0
  for (const group of batches([...wanted])) {
    for (const record of await cloud.read(group)) {
      if (!isInvoiceRecord(record)) continue
      await local.receive(record)
      received += 1
    }
  }

  return { sent: send.length, received, erased: erase.length, discarded }
}
