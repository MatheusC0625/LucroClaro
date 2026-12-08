import { liveQuery } from 'dexie'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { exportRealData, restoreRealData } from '../db/backup'
import { getDatabase } from '../db/databases'
import { invoiceStore } from '../db/invoices'
import { useDataMode } from '../hooks/useDataMode'
import { cloudClient } from '../services/cloud/instance'
import { syncInvoices } from '../services/sync/invoiceSync'
import { syncOnce, type SyncChoice, type SyncState } from '../services/sync/sync'
import { AccountContext, type AccountValue } from './accountContext'

const STATE_KEY = 'lucro-claro-sync'
const WAIT_MS = 2000

const syncState = {
  get(): SyncState | null {
    try {
      return JSON.parse(localStorage.getItem(STATE_KEY) ?? 'null') as SyncState | null
    } catch {
      return null
    }
  },
  set(state: SyncState) {
    localStorage.setItem(STATE_KEY, JSON.stringify(state))
  },
}

const messageOf = (problem: unknown) => (problem instanceof Error ? problem.message : 'Algo deu errado. Tente de novo.')
const returnAddress = () => `${window.location.origin}/conta`

function client() {
  if (!cloudClient) throw new Error('As contas ainda não estão ligadas neste site.')
  return cloudClient
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const { setMode } = useDataMode()
  const [email, setEmail] = useState(() => cloudClient?.session()?.email ?? null)
  const [status, setStatus] = useState<AccountValue['status']>('idle')
  const [error, setError] = useState<string | null>(null)
  const [conflict, setConflict] = useState<AccountValue['conflict']>(null)
  const [recovery, setRecovery] = useState(false)
  const [revision, setRevision] = useState(0)
  const queue = useRef<Promise<void>>(Promise.resolve())
  const showRealData = useRef(setMode)
  const linkRead = useRef(false)

  useEffect(() => {
    showRealData.current = setMode
  }, [setMode])

  const syncNow = useCallback((choice?: SyncChoice) => {
    const run = async () => {
      const session = cloudClient?.session()
      if (!cloudClient || !session) return
      const cloud = cloudClient
      setStatus('syncing')
      try {
        const result = await syncOnce(
          {
            userId: session.userId,
            cloud: { read: cloud.readSnapshot, write: cloud.writeSnapshot },
            local: { read: exportRealData, write: restoreRealData },
            state: syncState,
          },
          choice,
        )
        setConflict(result.status === 'conflict' ? { local: result.local, remote: result.remote } : null)
        if (result.status === 'received') {
          showRealData.current('real')
          setRevision((current) => current + 1)
        }
        if (result.status !== 'conflict') {
          await syncInvoices({
            cloud: { list: cloud.listInvoices, read: cloud.readInvoices, save: cloud.saveInvoices, erase: cloud.eraseInvoices },
            local: invoiceStore,
          })
        }
        setError(null)
        setStatus('ok')
      } catch (problem) {
        setError(messageOf(problem))
        setStatus('error')
        setEmail(cloud.session()?.email ?? null)
      }
    }
    queue.current = queue.current.then(run)
    return queue.current
  }, [])

  useEffect(() => {
    const hash = window.location.hash
    if (!cloudClient || linkRead.current || !/access_token=|error_description=/.test(hash)) return
    linkRead.current = true
    window.history.replaceState(null, '', window.location.pathname)
    cloudClient
      .acceptLink(hash)
      .then((kind) => {
        if (!kind) {
          setError('O link do e-mail venceu ou já foi usado. Peça outro.')
          return
        }
        setRecovery(kind === 'recovery')
        setEmail(cloudClient?.session()?.email ?? null)
        return syncNow()
      })
      .catch((problem) => setError(messageOf(problem)))
  }, [syncNow])

  useEffect(() => {
    if (!email) return
    let timer: number | undefined
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => void syncNow(), WAIT_MS)
    }
    const wake = () => {
      if (document.visibilityState === 'visible') void syncNow()
    }
    const { invoices, removedInvoices } = getDatabase('real')
    const watched = () => Promise.all([exportRealData(), invoices.toArray(), removedInvoices.toArray()])
    const changes = liveQuery(watched).subscribe({ next: schedule, error: () => undefined })
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', wake)
    return () => {
      window.clearTimeout(timer)
      changes.unsubscribe()
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
    }
  }, [email, syncNow])

  const value = useMemo<AccountValue>(
    () => ({
      email,
      status,
      error,
      conflict,
      recovery,
      revision,
      syncNow,
      async signIn(address, password) {
        const session = await client().signIn(address, password)
        setError(null)
        setEmail(session?.email ?? null)
      },
      async signUp(address, password) {
        const session = await client().signUp(address, password, returnAddress())
        setError(null)
        setEmail(session?.email ?? null)
        return session ? 'signed-in' : 'confirm-email'
      },
      async signOut() {
        await client().signOut()
        setEmail(null)
        setConflict(null)
        setRecovery(false)
        setError(null)
        setStatus('idle')
      },
      resetPassword: (address) => client().requestPasswordReset(address, returnAddress()),
      async changePassword(password) {
        await client().changePassword(password)
        setRecovery(false)
      },
    }),
    [email, status, error, conflict, recovery, revision, syncNow],
  )

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}
