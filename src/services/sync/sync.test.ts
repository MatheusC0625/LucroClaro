import { describe, expect, it } from 'vitest'
import type { BackupData } from '../backup/backupFile'
import { fingerprint } from './fingerprint'
import { syncOnce, type CloudSnapshot, type SyncPorts, type SyncState } from './sync'

const empty: BackupData = { orders: [], products: [], extraCosts: [], feeSettings: [], settings: [] }
const withProduct = (name: string): BackupData => ({ ...empty, products: [{ sku: 'P', name, unitCost: 500 }] })

function createCloud() {
  let row: CloudSnapshot | null = null
  return {
    read: async () => (row ? structuredClone(row) : null),
    write: async (data: BackupData, previous: number | null) => {
      if ((row?.version ?? null) !== previous) return null
      row = { data: structuredClone(data), version: (previous ?? 0) + 1 }
      return row.version
    },
    current: () => row,
  }
}

function createDevice(cloud: ReturnType<typeof createCloud>, start: BackupData, userId = 'u1') {
  let data = start
  let state: SyncState | null = null
  const ports: SyncPorts = {
    userId,
    cloud,
    local: { read: async () => data, write: async (next) => void (data = next) },
    state: { get: () => state, set: (next) => void (state = next) },
  }
  return {
    sync: (choice?: 'local' | 'cloud') => syncOnce(ports, choice).then((result) => result.status),
    edit: (next: BackupData) => void (data = next),
    name: () => data.products[0]?.name,
  }
}

describe('fingerprint', () => {
  it('não muda com a ordem das chaves', () => {
    expect(fingerprint({ a: 1, b: [{ c: 2, d: undefined }] })).toBe(fingerprint({ b: [{ c: 2 }], a: 1 }))
    expect(fingerprint({ a: 1 })).not.toBe(fingerprint({ a: 2 }))
  })
})

describe('syncOnce', () => {
  it('envia do computador e recebe no celular vazio', async () => {
    const cloud = createCloud()
    const computer = createDevice(cloud, withProduct('Chinelo'))
    const phone = createDevice(cloud, empty)

    expect(await computer.sync()).toBe('sent')
    expect(await phone.sync()).toBe('received')
    expect(phone.name()).toBe('Chinelo')
    expect(await phone.sync()).toBe('same')
  })

  it('leva a mudança de um aparelho para o outro', async () => {
    const cloud = createCloud()
    const computer = createDevice(cloud, withProduct('Chinelo'))
    const phone = createDevice(cloud, empty)
    await computer.sync()
    await phone.sync()

    phone.edit(withProduct('Chinelo novo'))
    expect(await phone.sync()).toBe('sent')
    expect(await computer.sync()).toBe('received')
    expect(computer.name()).toBe('Chinelo novo')
  })

  it('pergunta quando os dois mudaram e respeita a escolha', async () => {
    const cloud = createCloud()
    const computer = createDevice(cloud, withProduct('Chinelo'))
    const phone = createDevice(cloud, empty)
    await computer.sync()
    await phone.sync()
    computer.edit(withProduct('Do computador'))
    phone.edit(withProduct('Do celular'))
    await computer.sync()

    expect(await phone.sync()).toBe('conflict')
    expect(phone.name()).toBe('Do celular')
    expect(await phone.sync('cloud')).toBe('received')
    expect(phone.name()).toBe('Do computador')
  })

  it('não junta sozinho um aparelho que já tinha dados', async () => {
    const cloud = createCloud()
    await createDevice(cloud, withProduct('Da conta')).sync()
    const phone = createDevice(cloud, withProduct('Do celular'))

    expect(await phone.sync()).toBe('conflict')
    expect(await phone.sync('local')).toBe('sent')
    expect(cloud.current()?.data).toEqual(withProduct('Do celular'))
  })

  it('nunca apaga a conta sozinho quando o aparelho fica vazio', async () => {
    const cloud = createCloud()
    const computer = createDevice(cloud, withProduct('Chinelo'))
    await computer.sync()
    computer.edit(empty)

    expect(await computer.sync()).toBe('conflict')
    expect(cloud.current()?.version).toBe(1)
  })

  it('não cria registro para quem ainda não tem dados', async () => {
    const cloud = createCloud()
    expect(await createDevice(cloud, empty).sync()).toBe('same')
    expect(cloud.current()).toBeNull()
  })

  it('recusa dados fora do formato vindos da conta', async () => {
    const cloud = createCloud()
    await cloud.write({ products: 'x' } as unknown as BackupData, null)
    await expect(createDevice(cloud, empty).sync()).rejects.toThrow('formato')
  })
})
