import { createContext } from 'react'
import type { BackupData } from '../services/backup/backupFile'
import type { SyncChoice } from '../services/sync/sync'

export interface AccountValue {
  email: string | null
  status: 'idle' | 'syncing' | 'ok' | 'error'
  error: string | null
  conflict: { local: BackupData; remote: BackupData } | null
  recovery: boolean
  revision: number
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<'signed-in' | 'confirm-email'>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  changePassword: (password: string) => Promise<void>
  syncNow: (choice?: SyncChoice) => Promise<void>
}

export const AccountContext = createContext<AccountValue | null>(null)
