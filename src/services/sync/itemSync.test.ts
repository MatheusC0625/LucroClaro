import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { LucroClaroDatabase } from '../../db/database'
import { createDayStore } from '../../db/dayList'
import { createInvoiceStore } from '../../db/invoices'
import { createSyncedStore } from '../../db/synced'
import type { InvoiceRecord } from '../../types/invoice'
import type { Removal, SyncItem } from '../../types/shared'
import type { FichaOrder } from '../invoice/ficha'
import { syncItems } from './itemSync'

const order = (id: string): FichaOrder => ({
  id, shipBy: '', name: 'Pessoa Inventada', cpf: '11144477735', address: '', street: '', number: '',
  complement: '', district: '', city: '', state: '', cep: '', freight: '', total: '',
  items: [{ product: 'Chinelo - Preto,37', name: 'Chinelo', quantity: '1', unit: '', subtotal: '' }],
})

const record = (orderId: string, savedAt: number): InvoiceRecord => ({
  orderId,
  savedAt,
  xml: '<nfeProc/>',
  fileName: 'nota.xml',
  accessKey: '1'.repeat(44),
  number: '1',
  series: '1',
  issuedOn: '2026-12-06',
  protocol: '1',
  authorized: true,
  recipientDocument: '11144477735',
  total: '32,90',
  order: order(orderId),
})

function account() {
  const rows = new Map<string, { data: unknown; savedAt: number; removed: boolean }>()
  return {
    rows,
    list: async () => [...rows].map(([id, row]) => ({ id, savedAt: row.savedAt, removed: row.removed })),
    read: async (ids: string[]) => ids.map((id) => ({ id, savedAt: rows.get(id)!.savedAt, data: rows.get(id)!.data })),
    save: async (items: SyncItem[]) => {
      for (const item of items) rows.set(item.id, { data: item.data, savedAt: item.savedAt, removed: false })
    },
    erase: async (removals: Removal[]) => {
      for (const item of removals) rows.set(item.id, { data: null, savedAt: item.removedAt, removed: true })
    },
  }
}

let count = 0
function device(clock = { time: 100 }) {
  const db = new LucroClaroDatabase(`aparelho-${count++}`)
  const now = () => clock.time
  const notes = createInvoiceStore(db, now)
  return {
    clock,
    notes,
    day: createDayStore(db, now),
    local: createSyncedStore(db),
    ids: async () => (await notes.list()).map((item) => item.orderId).sort(),
  }
}

type Cloud = ReturnType<typeof account>
const sync = (cloud: Cloud, target: ReturnType<typeof device>) => syncItems({ cloud, local: target.local })

describe('sincronização das notas', () => {
  it('leva as notas de um aparelho para o outro e não reenvia o que já está igual', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await computer.notes.save(record('A', 1))
    await computer.notes.save(record('B', 2))

    expect(await sync(cloud, computer)).toMatchObject({ sent: 2, received: 0 })
    expect(await sync(cloud, phone)).toMatchObject({ sent: 0, received: 2 })
    expect(await phone.ids()).toEqual(['A', 'B'])
    expect(await sync(cloud, computer)).toEqual({ sent: 0, received: 0, erased: 0, discarded: 0 })
  })

  it('um aparelho vazio nunca apaga o que está na conta', async () => {
    const cloud = account()
    await cloud.save([{ id: 'A', savedAt: 1, data: record('A', 1) }])
    const phone = device()

    await sync(cloud, phone)

    expect(cloud.rows.get('A')?.removed).toBe(false)
    expect(await phone.ids()).toEqual(['A'])
  })

  it('apagar em um aparelho apaga os dados na conta e no outro aparelho', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await computer.notes.save(record('A', 1))
    await sync(cloud, computer)
    await sync(cloud, phone)

    await phone.notes.remove(['A'])
    await sync(cloud, phone)
    await sync(cloud, computer)

    expect(cloud.rows.get('A')).toEqual({ data: null, savedAt: 100, removed: true })
    expect(await computer.ids()).toEqual([])
    expect(await phone.ids()).toEqual([])
    expect(await phone.local.removals()).toEqual([])
  })

  it('apagar várias notas de uma vez vale para a conta e o outro aparelho', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    const ids = Array.from({ length: 33 }, (_, index) => `P${index}`)
    for (const id of ids) await computer.notes.save(record(id, 1))
    await sync(cloud, computer)
    await sync(cloud, phone)

    await computer.notes.remove(ids)
    expect(await sync(cloud, computer)).toMatchObject({ erased: 33 })
    await sync(cloud, phone)

    expect([...cloud.rows.values()].every((row) => row.removed && row.data === null)).toBe(true)
    expect(await phone.ids()).toEqual([])
  })

  it('uma nota anexada de novo depois de apagada volta a valer', async () => {
    const cloud = account()
    await cloud.erase([{ id: 'A', removedAt: 100 }])
    const computer = device()
    await computer.notes.save(record('A', 200))

    await sync(cloud, computer)

    expect(cloud.rows.get('A')).toMatchObject({ savedAt: 200, removed: false })
    expect(await computer.ids()).toEqual(['A'])
  })

  it('entre duas versões da mesma nota fica a mais nova', async () => {
    const cloud = account()
    await cloud.save([{ id: 'A', savedAt: 5, data: record('A', 5) }])
    const old = device()
    await old.notes.save(record('A', 1))

    await sync(cloud, old)

    expect((await old.notes.list())[0].savedAt).toBe(5)
    expect(cloud.rows.get('A')?.savedAt).toBe(5)
  })

  it('uma exclusão antiga não apaga a nota anexada depois em outro aparelho', async () => {
    const cloud = account()
    await cloud.save([{ id: 'A', savedAt: 500, data: record('A', 500) }])
    const phone = device({ time: 100 })
    await phone.notes.remove(['A'])

    await sync(cloud, phone)

    expect(await phone.ids()).toEqual(['A'])
    expect(cloud.rows.get('A')?.removed).toBe(false)
  })

  it('ignora o que não tem o formato esperado', async () => {
    const cloud = account()
    for (const id of ['X', 'ficha', 'foto:Chinelo', 'emitida:X']) cloud.rows.set(id, { data: { id }, savedAt: 1, removed: false })
    const phone = device()

    expect(await sync(cloud, phone)).toMatchObject({ received: 0 })
    expect(await phone.local.list()).toEqual([])
  })
})

describe('sincronização da lista do dia', () => {
  it('a lista carregada no computador aparece no celular, e a nova substitui a antiga', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await computer.day.saveList([order('A')])
    await sync(cloud, computer)
    await sync(cloud, phone)
    expect((await phone.day.list())?.orders.map((item) => item.id)).toEqual(['A'])

    computer.clock.time = 200
    await computer.day.saveList([order('B'), order('C')])
    await sync(cloud, computer)
    await sync(cloud, phone)

    expect((await phone.day.list())?.orders.map((item) => item.id)).toEqual(['B', 'C'])
    expect(JSON.stringify(cloud.rows.get('ficha'))).not.toContain('"A"')
  })

  it('apagar a lista tira os dados da conta e do outro aparelho', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await computer.day.saveList([order('A')])
    await sync(cloud, computer)
    await sync(cloud, phone)

    phone.clock.time = 300
    await phone.day.clearList()
    await sync(cloud, phone)
    await sync(cloud, computer)

    expect(cloud.rows.get('ficha')).toEqual({ data: null, savedAt: 300, removed: true })
    expect(await computer.day.list()).toBeNull()
  })

  it('a marcação de emitida vale nos dois e também pode ser desfeita', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await computer.day.setDone('A', true)
    await sync(cloud, computer)
    await sync(cloud, phone)
    expect(await phone.day.done()).toEqual(['A'])

    phone.clock.time = 400
    await phone.day.setDone('A', false)
    await sync(cloud, phone)
    await sync(cloud, computer)

    expect(await computer.day.done()).toEqual([])
  })

  it('as fotos vão junto, e trocar ou apagar vale nos dois', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await phone.notes.rememberColors(order('A').items)
    await computer.notes.setPhoto('Chinelo', 'Preto', 'data:image/jpeg;base64,um')
    await sync(cloud, computer)
    await sync(cloud, phone)
    expect(await phone.notes.photos()).toEqual({ 'Chinelo - Preto': 'data:image/jpeg;base64,um' })

    computer.clock.time = 200
    await computer.notes.setPhoto('Chinelo', 'Preto', 'data:image/jpeg;base64,dois')
    await sync(cloud, computer)
    await sync(cloud, phone)
    expect(await phone.notes.photos()).toEqual({ 'Chinelo - Preto': 'data:image/jpeg;base64,dois' })

    computer.clock.time = 300
    await computer.notes.removePhoto('Chinelo', 'Preto')
    await sync(cloud, computer)
    await sync(cloud, phone)
    expect(await phone.notes.photos()).toEqual({})
  })
})
