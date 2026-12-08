import { describe, expect, it } from 'vitest'
import { createCloudClient, SESSION_KEY, type KeyValueStore } from './client'
import { readCloudConfig } from './config'

const config = { url: 'https://exemplo.supabase.co', key: 'sb_publishable_exemplo' }
const empty = { orders: [], products: [], extraCosts: [], feeSettings: [], settings: [] }

function memory(): KeyValueStore {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  }
}

function server(replies: [number, unknown][]) {
  const calls: { url: string; method: string; headers: Record<string, string>; body: unknown }[] = []
  const request = (async (url: string, init: RequestInit) => {
    calls.push({
      url,
      method: init.method ?? 'GET',
      headers: init.headers as Record<string, string>,
      body: init.body ? JSON.parse(init.body as string) : undefined,
    })
    const [status, payload] = replies.shift() ?? [500, null]
    return new Response(JSON.stringify(payload), { status })
  }) as unknown as typeof fetch
  return { request, calls }
}

const tokens = (access: string) => ({
  access_token: access,
  refresh_token: `r-${access}`,
  expires_in: 3600,
  user: { id: 'u1', email: 'pessoa@exemplo.com' },
})

describe('readCloudConfig', () => {
  it('só liga com endereço seguro e chave pública', () => {
    expect(readCloudConfig(`${config.url}/`, config.key)).toEqual(config)
    expect(readCloudConfig(undefined, undefined)).toBeNull()
    expect(readCloudConfig('http://exemplo', config.key)).toBeNull()
  })

  it('recusa chave secreta', () => {
    expect(readCloudConfig(config.url, 'sb_secret_abc')).toBeNull()
    expect(readCloudConfig(config.url, `a.${btoa('{"role":"service_role"}')}.b`)).toBeNull()
  })
})

describe('createCloudClient', () => {
  it('entra, guarda a sessão e usa o acesso do usuário', async () => {
    const storage = memory()
    const { request, calls } = server([[200, tokens('a1')], [200, []]])
    const client = createCloudClient(config, storage, request)

    await client.signIn('pessoa@exemplo.com', 'senha-de-teste')
    expect(client.session()?.email).toBe('pessoa@exemplo.com')
    expect(storage.getItem(SESSION_KEY)).not.toContain('senha-de-teste')
    expect(await client.readSnapshot()).toBeNull()
    expect(calls[0].headers.Authorization).toBeUndefined()
    expect(calls[1].headers.Authorization).toBe('Bearer a1')
  })

  it('renova o acesso vencido', async () => {
    let time = 0
    const { request, calls } = server([[200, tokens('a1')], [200, tokens('a2')], [200, []]])
    const client = createCloudClient(config, memory(), request, () => time)
    await client.signIn('pessoa@exemplo.com', 'senha-de-teste')
    time = 3_600_000

    await client.readSnapshot()
    expect(calls[1].url).toContain('grant_type=refresh_token')
    expect(calls[2].headers.Authorization).toBe('Bearer a2')
  })

  it('sai da conta quando a renovação é recusada', async () => {
    let time = 0
    const { request } = server([[200, tokens('a1')], [400, { error_code: 'refresh_token_not_found' }]])
    const client = createCloudClient(config, memory(), request, () => time)
    await client.signIn('pessoa@exemplo.com', 'senha-de-teste')
    time = 3_600_000

    await expect(client.readSnapshot()).rejects.toThrow('sessão')
    expect(client.session()).toBeNull()
  })

  it('traduz o erro de senha', async () => {
    const { request } = server([[400, { error_code: 'invalid_credentials' }]])
    await expect(createCloudClient(config, memory(), request).signIn('a@b.com', 'x')).rejects.toThrow(
      'E-mail ou senha incorretos.',
    )
  })

  it('avisa quando outro aparelho gravou antes', async () => {
    const { request, calls } = server([[200, tokens('a1')], [200, []], [409, {}]])
    const client = createCloudClient(config, memory(), request)
    await client.signIn('pessoa@exemplo.com', 'senha-de-teste')

    expect(await client.writeSnapshot(empty, 3)).toBeNull()
    expect(calls[1].method).toBe('PATCH')
    expect(calls[1].url).toContain('user_id=eq.u1&version=eq.3')
    expect(await client.writeSnapshot(empty, null)).toBeNull()
  })

  it('entra pelo link do e-mail', async () => {
    const { request } = server([[200, { id: 'u1', email: 'pessoa@exemplo.com' }]])
    const client = createCloudClient(config, memory(), request)

    expect(await client.acceptLink('#access_token=a&refresh_token=b&type=recovery')).toBe('recovery')
    expect(client.session()?.userId).toBe('u1')
    expect(await client.acceptLink('#outra-coisa')).toBeNull()
  })
})

describe('notas na conta', () => {
  async function signedIn(replies: [number, unknown][]) {
    const fake = server([[200, tokens('a')], ...replies])
    const client = createCloudClient(config, memory(), fake.request)
    await client.signIn('pessoa@exemplo.com', 'senha-de-teste')
    return { client, calls: fake.calls }
  }

  it('grava na linha do próprio usuário e apaga o conteúdo ao excluir', async () => {
    const { client, calls } = await signedIn([[201, null]])

    await client.eraseInvoices([{ orderId: 'A', removedAt: 7 }])

    expect(calls[1].url).toBe(`${config.url}/rest/v1/invoices?on_conflict=user_id,order_id`)
    expect(calls[1].headers.Prefer).toBe('resolution=merge-duplicates,return=minimal')
    expect(calls[1].body).toEqual([{ user_id: 'u1', order_id: 'A', data: null, saved_at: 7, removed: true }])
  })

  it('lista sem baixar o conteúdo das notas', async () => {
    const { client, calls } = await signedIn([[200, [{ order_id: 'A', saved_at: 7, removed: false }]]])

    expect(await client.listInvoices()).toEqual([{ orderId: 'A', savedAt: 7, removed: false }])
    expect(calls[1].url).toContain('select=order_id,saved_at,removed&')
  })

  it('avisa quando a tabela das notas ainda não foi criada', async () => {
    const { client } = await signedIn([[404, { code: 'PGRST205' }]])

    await expect(client.listInvoices()).rejects.toThrow('falta rodar o script das notas')
  })
})
