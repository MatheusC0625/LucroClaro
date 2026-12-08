import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import type { InvoiceRecord } from '../types/invoice'
import { exportAll, restoreAll } from './backup'
import { LucroClaroDatabase } from './database'
import { createInvoiceStore } from './invoices'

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

describe('notas guardadas', () => {
  it('lista da mais nova para a mais antiga e permite apagar', async () => {
    const store = createInvoiceStore(new LucroClaroDatabase('notas-lista'))
    await store.save(record('A', 1))
    await store.save(record('B', 2))
    expect((await store.list()).map((item) => item.orderId)).toEqual(['B', 'A'])

    await store.remove(['B'])
    expect((await store.list()).map((item) => item.orderId)).toEqual(['A'])
  })

  it('guarda uma foto por cor e permite trocar e apagar', async () => {
    const store = createInvoiceStore(new LucroClaroDatabase('notas-fotos'))
    await store.setPhoto('Chinelo', 'Preto', 'data:um')
    await store.setPhoto('Chinelo', 'preto', 'data:dois')
    await store.setPhoto('Chinelo', 'Branco', 'data:branco')
    expect(await store.photos()).toEqual({ 'Chinelo - preto': 'data:dois', 'Chinelo - Branco': 'data:branco' })

    await store.removePhoto('Chinelo', 'Preto')
    expect(await store.photos()).toEqual({ 'Chinelo - Branco': 'data:branco' })
  })

  it('anota as cores vistas no relatório sem apagar fotos', async () => {
    const store = createInvoiceStore(new LucroClaroDatabase('notas-cores'))
    await store.setPhoto('Chinelo', 'Branco', 'data:branco')
    await store.rememberColors([
      { name: 'Chinelo', product: 'Chinelo - Branco,35/36' },
      { name: 'Chinelo', product: 'Chinelo - Preto,35/36' },
      { name: 'Chinelo', product: 'Chinelo - Preto,39/40' },
      { name: 'Meia', product: 'Meia' },
    ])

    expect(await store.photos()).toEqual({ 'Chinelo - Branco': 'data:branco', 'Chinelo - Preto': '' })
  })

  it('não vai para o backup, e restaurar um backup não apaga as notas', async () => {
    const db = new LucroClaroDatabase('notas-backup')
    const store = createInvoiceStore(db)
    await store.save(record('A', 1))

    const data = await exportAll(db)
    expect(JSON.stringify(data)).not.toContain('Pessoa Inventada')

    await restoreAll(db, data)
    expect(await store.list()).toHaveLength(1)
  })
})
