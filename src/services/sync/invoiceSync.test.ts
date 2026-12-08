import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { LucroClaroDatabase } from '../../db/database'
import { createInvoiceStore } from '../../db/invoices'
import type { InvoiceRecord, InvoiceRemoval } from '../../types/invoice'
import { syncInvoices } from './invoiceSync'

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
  order: {
    id: orderId, shipBy: '', name: 'Pessoa Inventada', cpf: '11144477735', address: '', street: '', number: '',
    complement: '', district: '', city: '', state: '', cep: '', freight: '', total: '', items: [],
  },
})

function account() {
  const rows = new Map<string, { data: unknown; savedAt: number; removed: boolean }>()
  return {
    rows,
    list: async () => [...rows].map(([orderId, row]) => ({ orderId, savedAt: row.savedAt, removed: row.removed })),
    read: async (ids: string[]) => ids.map((id) => rows.get(id)?.data),
    save: async (records: InvoiceRecord[]) => {
      for (const item of records) rows.set(item.orderId, { data: item, savedAt: item.savedAt, removed: false })
    },
    erase: async (removals: InvoiceRemoval[]) => {
      for (const item of removals) rows.set(item.orderId, { data: null, savedAt: item.removedAt, removed: true })
    },
  }
}

let count = 0
function device(clock = { time: 100 }) {
  const store = createInvoiceStore(new LucroClaroDatabase(`aparelho-${count++}`), () => clock.time)
  return { store, ids: async () => (await store.list()).map((item) => item.orderId).sort() }
}

describe('sincronização das notas', () => {
  it('leva as notas de um aparelho para o outro e não reenvia o que já está igual', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await computer.store.save(record('A', 1))
    await computer.store.save(record('B', 2))

    expect(await syncInvoices({ cloud, local: computer.store })).toMatchObject({ sent: 2, received: 0 })
    expect(await syncInvoices({ cloud, local: phone.store })).toMatchObject({ sent: 0, received: 2 })
    expect(await phone.ids()).toEqual(['A', 'B'])
    expect(await syncInvoices({ cloud, local: computer.store })).toEqual({ sent: 0, received: 0, erased: 0, discarded: 0 })
  })

  it('um aparelho vazio nunca apaga as notas da conta', async () => {
    const cloud = account()
    await cloud.save([record('A', 1)])
    const phone = device()

    await syncInvoices({ cloud, local: phone.store })

    expect(cloud.rows.get('A')?.removed).toBe(false)
    expect(await phone.ids()).toEqual(['A'])
  })

  it('apagar em um aparelho apaga os dados na conta e no outro aparelho', async () => {
    const cloud = account()
    const computer = device()
    const phone = device()
    await computer.store.save(record('A', 1))
    await syncInvoices({ cloud, local: computer.store })
    await syncInvoices({ cloud, local: phone.store })

    await phone.store.remove('A')
    await syncInvoices({ cloud, local: phone.store })
    await syncInvoices({ cloud, local: computer.store })

    expect(cloud.rows.get('A')).toEqual({ data: null, savedAt: 100, removed: true })
    expect(await computer.ids()).toEqual([])
    expect(await phone.ids()).toEqual([])
    expect(await phone.store.removals()).toEqual([])
  })

  it('uma nota anexada de novo depois de apagada volta a valer', async () => {
    const cloud = account()
    await cloud.erase([{ orderId: 'A', removedAt: 100 }])
    const computer = device()
    await computer.store.save(record('A', 200))

    await syncInvoices({ cloud, local: computer.store })

    expect(cloud.rows.get('A')).toMatchObject({ savedAt: 200, removed: false })
    expect(await computer.ids()).toEqual(['A'])
  })

  it('entre duas versões da mesma nota fica a mais nova', async () => {
    const cloud = account()
    await cloud.save([record('A', 5)])
    const old = device()
    await old.store.save(record('A', 1))

    await syncInvoices({ cloud, local: old.store })

    expect((await old.store.list())[0].savedAt).toBe(5)
    expect(cloud.rows.get('A')?.savedAt).toBe(5)
  })

  it('uma exclusão antiga não apaga a nota anexada depois em outro aparelho', async () => {
    const cloud = account()
    await cloud.save([record('A', 500)])
    const phone = device({ time: 100 })
    await phone.store.remove('A')

    await syncInvoices({ cloud, local: phone.store })

    expect(await phone.ids()).toEqual(['A'])
    expect(cloud.rows.get('A')?.removed).toBe(false)
  })

  it('ignora o que não parece uma nota', async () => {
    const cloud = account()
    cloud.rows.set('X', { data: { orderId: 'X' }, savedAt: 1, removed: false })
    const phone = device()

    expect(await syncInvoices({ cloud, local: phone.store })).toMatchObject({ received: 0 })
    expect(await phone.ids()).toEqual([])
  })
})
