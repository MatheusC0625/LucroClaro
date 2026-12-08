export interface SharedRecord {
  key: string
  savedAt: number
  data: unknown
}

export interface SyncItem {
  id: string
  savedAt: number
  data: unknown
}

export interface Removal {
  id: string
  removedAt: number
}
