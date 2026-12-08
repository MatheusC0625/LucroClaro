import type { Removal, SyncItem } from '../../types/shared'
import type { BackupData } from '../backup/backupFile'
import type { CloudEntry } from '../sync/itemSync'
import type { CloudSnapshot } from '../sync/sync'
import type { CloudConfig } from './config'

export const SESSION_KEY = 'lucro-claro-conta'
const REFRESH_MARGIN_MS = 60_000
const PAGE_SIZE = 1000
const NO_INVOICE_TABLE = 'As notas ainda não vão para a conta: falta rodar o script das notas no Supabase.'

export interface Session {
  accessToken: string
  refreshToken: string
  expiresAt: number
  userId: string
  email: string
}

export interface KeyValueStore {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

interface TokenResponse {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  user?: { id: string; email: string }
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Falta confirmar o e-mail. Abra a mensagem que enviamos e clique no link.',
  user_already_exists: 'Já existe uma conta com este e-mail. Use a opção Entrar.',
  weak_password: 'A senha é fraca. Use pelo menos 8 caracteres, com letras e números.',
  same_password: 'A nova senha precisa ser diferente da anterior.',
  over_email_send_rate_limit: 'Muitos e-mails em pouco tempo. Espere alguns minutos e tente de novo.',
  over_request_rate_limit: 'Muitas tentativas. Espere um pouco e tente de novo.',
  signup_disabled: 'A criação de contas está desligada neste site.',
}

export class CloudError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export function createCloudClient(
  config: CloudConfig,
  storage: KeyValueStore,
  request: typeof fetch = (input, init) => fetch(input, init),
  now: () => number = Date.now,
) {
  async function call<T>(path: string, init: { method?: string; body?: unknown; token?: string; prefer?: string } = {}) {
    const headers: Record<string, string> = { apikey: config.key, 'Content-Type': 'application/json' }
    if (init.token) headers.Authorization = `Bearer ${init.token}`
    if (init.prefer) headers.Prefer = init.prefer

    let response: Response
    try {
      response = await request(`${config.url}${path}`, {
        method: init.method ?? 'GET',
        headers,
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      })
    } catch {
      throw new CloudError('Sem conexão com o servidor. Confira a internet.', 0)
    }

    const text = await response.text()
    let payload: unknown = null
    try {
      payload = text ? JSON.parse(text) : null
    } catch {
      payload = null
    }
    if (!response.ok) {
      const code = (payload as { error_code?: string } | null)?.error_code ?? ''
      throw new CloudError(MESSAGES[code] ?? 'O servidor não aceitou o pedido. Tente de novo em instantes.', response.status)
    }
    return payload as T
  }

  function session(): Session | null {
    try {
      return JSON.parse(storage.getItem(SESSION_KEY) ?? 'null') as Session | null
    } catch {
      return null
    }
  }

  function keep(response: TokenResponse): Session | null {
    if (!response.access_token || !response.refresh_token || !response.user) return null
    const next: Session = {
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
      expiresAt: now() + (response.expires_in ?? 3600) * 1000,
      userId: response.user.id,
      email: response.user.email,
    }
    storage.setItem(SESSION_KEY, JSON.stringify(next))
    return next
  }

  async function token(): Promise<string> {
    const current = session()
    if (!current) throw new CloudError('Entre na sua conta de novo.', 401)
    if (current.expiresAt - REFRESH_MARGIN_MS > now()) return current.accessToken
    try {
      const response = await call<TokenResponse>('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: { refresh_token: current.refreshToken },
      })
      const next = keep(response)
      if (next) return next.accessToken
    } catch (problem) {
      if (!(problem instanceof CloudError) || ![400, 401, 403].includes(problem.status)) throw problem
    }
    storage.removeItem(SESSION_KEY)
    throw new CloudError('Sua sessão acabou. Entre na conta de novo.', 401)
  }

  const redirect = (to: string) => `redirect_to=${encodeURIComponent(to)}`

  async function invoices<T>(query: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
    try {
      return await call<T>(`/rest/v1/invoices?${query}`, { ...init, token: await token() })
    } catch (problem) {
      if (problem instanceof CloudError && problem.status === 404) throw new CloudError(NO_INVOICE_TABLE, 404)
      throw problem
    }
  }

  async function upsertItems(rows: { order_id: string; data: unknown; saved_at: number; removed: boolean }[]) {
    const userId = session()?.userId
    await invoices('on_conflict=user_id,order_id', {
      method: 'POST',
      body: rows.map((row) => ({ user_id: userId, ...row })),
      prefer: 'resolution=merge-duplicates,return=minimal',
    })
  }

  return {
    session,

    async signUp(email: string, password: string, returnTo: string): Promise<Session | null> {
      return keep(
        await call<TokenResponse>(`/auth/v1/signup?${redirect(returnTo)}`, { method: 'POST', body: { email, password } }),
      )
    },

    async signIn(email: string, password: string): Promise<Session | null> {
      return keep(
        await call<TokenResponse>('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } }),
      )
    },

    async signOut(): Promise<void> {
      const current = session()
      storage.removeItem(SESSION_KEY)
      if (!current) return
      await call('/auth/v1/logout?scope=local', { method: 'POST', token: current.accessToken }).catch(() => undefined)
    },

    async requestPasswordReset(email: string, returnTo: string): Promise<void> {
      await call(`/auth/v1/recover?${redirect(returnTo)}`, { method: 'POST', body: { email } })
    },

    async changePassword(password: string): Promise<void> {
      await call('/auth/v1/user', { method: 'PUT', body: { password }, token: await token() })
    },

    async acceptLink(hash: string): Promise<'signed-in' | 'recovery' | null> {
      const values = new URLSearchParams(hash.replace(/^#/, ''))
      const accessToken = values.get('access_token')
      const refreshToken = values.get('refresh_token')
      if (!accessToken || !refreshToken) return null
      const user = await call<{ id: string; email: string }>('/auth/v1/user', { token: accessToken })
      keep({ access_token: accessToken, refresh_token: refreshToken, expires_in: Number(values.get('expires_in')) || 3600, user })
      return values.get('type') === 'recovery' ? 'recovery' : 'signed-in'
    },

    async listItems(): Promise<CloudEntry[]> {
      const entries: CloudEntry[] = []
      for (let offset = 0; ; offset += PAGE_SIZE) {
        const rows = await invoices<{ order_id: string; saved_at: number; removed: boolean }[]>(
          `select=order_id,saved_at,removed&order=order_id&limit=${PAGE_SIZE}&offset=${offset}`,
        )
        entries.push(...rows.map((row) => ({ id: row.order_id, savedAt: row.saved_at, removed: row.removed })))
        if (rows.length < PAGE_SIZE) return entries
      }
    },

    async readItems(ids: string[]): Promise<SyncItem[]> {
      const list = ids.map((id) => `"${id.replace(/["\\]/g, '')}"`).join(',')
      const rows = await invoices<{ order_id: string; saved_at: number; data: unknown }[]>(
        `select=order_id,saved_at,data&removed=is.false&order_id=in.(${encodeURIComponent(list)})`,
      )
      return rows.map((row) => ({ id: row.order_id, savedAt: row.saved_at, data: row.data }))
    },

    async saveItems(items: SyncItem[]): Promise<void> {
      await upsertItems(
        items.map((item) => ({ order_id: item.id, data: item.data, saved_at: item.savedAt, removed: false })),
      )
    },

    async eraseItems(removals: Removal[]): Promise<void> {
      await upsertItems(
        removals.map((removal) => ({ order_id: removal.id, data: null, saved_at: removal.removedAt, removed: true })),
      )
    },

    async readSnapshot(): Promise<CloudSnapshot | null> {
      const rows = await call<CloudSnapshot[]>('/rest/v1/snapshots?select=data,version', { token: await token() })
      return rows[0] ?? null
    },

    async writeSnapshot(data: BackupData, previousVersion: number | null): Promise<number | null> {
      const bearer = await token()
      const version = (previousVersion ?? 0) + 1
      const body = { data, version, updated_at: new Date(now()).toISOString() }
      try {
        const rows = await call<{ version: number }[]>(
          previousVersion === null
            ? '/rest/v1/snapshots?select=version'
            : `/rest/v1/snapshots?select=version&user_id=eq.${session()?.userId}&version=eq.${previousVersion}`,
          {
            method: previousVersion === null ? 'POST' : 'PATCH',
            body,
            token: bearer,
            prefer: 'return=representation',
          },
        )
        return rows[0]?.version ?? null
      } catch (problem) {
        if (problem instanceof CloudError && problem.status === 409) return null
        throw problem
      }
    },
  }
}

export type CloudClient = ReturnType<typeof createCloudClient>
