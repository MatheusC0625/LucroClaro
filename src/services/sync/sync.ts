import { buildBackup, parseBackup, type BackupData } from '../backup/backupFile'
import { fingerprint } from './fingerprint'

export interface CloudSnapshot {
  data: unknown
  version: number
}

export interface SyncState {
  userId: string
  version: number
  fingerprint: string
}

export interface SyncPorts {
  userId: string
  cloud: {
    read: () => Promise<CloudSnapshot | null>
    write: (data: BackupData, previousVersion: number | null) => Promise<number | null>
  }
  local: {
    read: () => Promise<BackupData>
    write: (data: BackupData) => Promise<void>
  }
  state: {
    get: () => SyncState | null
    set: (state: SyncState) => void
  }
}

export type SyncChoice = 'local' | 'cloud'

export type SyncResult =
  | { status: 'same' | 'sent' | 'received' }
  | { status: 'conflict'; local: BackupData; remote: BackupData }

export const isEmptyData = (data: BackupData) =>
  data.orders.length === 0 && data.products.length === 0 && data.extraCosts.length === 0

function readRemote(snapshot: CloudSnapshot): BackupData {
  const result = parseBackup(JSON.stringify(buildBackup(snapshot.data as BackupData, '')))
  if (!result.ok) throw new Error('Os dados guardados na conta estão em um formato que não consigo ler.')
  return result.data
}

export async function syncOnce(ports: SyncPorts, choice?: SyncChoice): Promise<SyncResult> {
  const { userId, cloud, local, state } = ports
  const snapshot = await cloud.read()
  const mine = await local.read()
  const mineMark = fingerprint(mine)
  const stored = state.get()
  const last = stored?.userId === userId ? stored : null
  const remember = (version: number, mark: string) => state.set({ userId, version, fingerprint: mark })

  async function send(previousVersion: number | null): Promise<SyncResult> {
    const version = await cloud.write(mine, previousVersion)
    if (version === null) return syncOnce(ports)
    remember(version, mineMark)
    return { status: 'sent' }
  }

  if (!snapshot) {
    return isEmptyData(mine) ? { status: 'same' } : send(null)
  }

  const theirs = readRemote(snapshot)
  const theirsMark = fingerprint(theirs)

  async function receive(version: number): Promise<SyncResult> {
    if (fingerprint(await local.read()) !== mineMark) return syncOnce(ports)
    await local.write(theirs)
    remember(version, fingerprint(await local.read()))
    return { status: 'received' }
  }

  if (mineMark === theirsMark) {
    remember(snapshot.version, mineMark)
    return { status: 'same' }
  }
  if (choice === 'local') return send(snapshot.version)
  if (choice === 'cloud') return receive(snapshot.version)

  const conflict: SyncResult = { status: 'conflict', local: mine, remote: theirs }
  if (!last) return isEmptyData(mine) ? receive(snapshot.version) : conflict

  const changedHere = mineMark !== last.fingerprint
  const changedThere = snapshot.version !== last.version

  if (changedHere && isEmptyData(mine) && !isEmptyData(theirs)) return conflict
  if (changedHere && changedThere) return conflict
  if (changedThere) return receive(snapshot.version)
  if (changedHere) return send(snapshot.version)
  return { status: 'same' }
}
