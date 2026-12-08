import type { Removal, SyncItem } from '../../types/shared'

export interface CloudEntry {
  id: string
  savedAt: number
  removed: boolean
}

export interface ItemSyncPorts {
  cloud: {
    list: () => Promise<CloudEntry[]>
    read: (ids: string[]) => Promise<SyncItem[]>
    save: (items: SyncItem[]) => Promise<void>
    erase: (removals: Removal[]) => Promise<void>
  }
  local: {
    list: () => Promise<SyncItem[]>
    removals: () => Promise<Removal[]>
    receive: (item: SyncItem) => Promise<boolean>
    discard: (id: string, savedAt: number) => Promise<void>
    forgetRemoval: (id: string) => Promise<void>
  }
}

const WRITE_BATCH = 20
const READ_BATCH = 8

function batches<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  )
}

export async function syncItems({ cloud, local }: ItemSyncPorts) {
  const remote = new Map((await cloud.list()).map((entry) => [entry.id, entry]))
  const mine = new Map((await local.list()).map((item) => [item.id, item]))
  const send: SyncItem[] = []
  const wanted = new Set<string>()
  const erase: Removal[] = []
  const handled = new Set<string>()
  let discarded = 0

  for (const removal of await local.removals()) {
    const there = remote.get(removal.id)
    if (mine.has(removal.id) || !there || there.removed || there.savedAt > removal.removedAt) {
      await local.forgetRemoval(removal.id)
      continue
    }
    erase.push(removal)
    handled.add(removal.id)
  }

  for (const item of mine.values()) {
    const there = remote.get(item.id)
    if (!there) {
      send.push(item)
    } else if (there.removed) {
      if (item.savedAt > there.savedAt) {
        send.push(item)
      } else {
        await local.discard(item.id, item.savedAt)
        discarded += 1
      }
    } else if (item.savedAt > there.savedAt) {
      send.push(item)
    } else if (item.savedAt < there.savedAt) {
      wanted.add(item.id)
    }
  }

  for (const entry of remote.values()) {
    if (!entry.removed && !mine.has(entry.id) && !handled.has(entry.id)) wanted.add(entry.id)
  }

  for (const group of batches(erase, WRITE_BATCH)) {
    await cloud.erase(group)
    for (const removal of group) await local.forgetRemoval(removal.id)
  }

  for (const group of batches(send, WRITE_BATCH)) await cloud.save(group)

  let received = 0
  for (const group of batches([...wanted], READ_BATCH)) {
    for (const item of await cloud.read(group)) {
      if (await local.receive(item)) received += 1
    }
  }

  return { sent: send.length, received, erased: erase.length, discarded }
}
