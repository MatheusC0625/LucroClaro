import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import {
  backupFileName,
  buildBackup,
  describeBackupData,
  parseBackup,
  type BackupData,
} from './backupFile'

const order: Order = {
  id: 'A',
  createdDate: '2026-12-02',
  status: 'completed',
  items: [{ sku: 'P', name: 'Produto', quantity: 1, total: 3290, payout: 2182 }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
  settled: true,
}

const data: BackupData = {
  orders: [order],
  products: [{ sku: 'P', name: 'Produto', unitCost: 1000, salePrice: 3290, versions: [{ id: 'v', name: 'Com botons', salePrice: 3290, unitCost: 1800 }] }],
  extraCosts: [{ id: 'x', name: 'Sacola', amount: 80, active: true }],
  feeSettings: [{ effectiveFrom: '2026-10-01', commissionPercent: 20, fixedFeePerItem: 450 }],
  settings: [{ key: 'goal', value: { metric: 'profit', dailyTarget: 0, monthlyTarget: 0 } }],
}

describe('parseBackup', () => {
  it('lê de volta o que foi exportado', () => {
    const text = JSON.stringify(buildBackup(data, '2026-12-02T10:00:00.000Z'))
    expect(parseBackup(text)).toEqual({ ok: true, data, exportedAt: '2026-12-02T10:00:00.000Z' })
  })

  it('recusa arquivo que não é JSON ou não é do Lucro Claro', () => {
    expect(parseBackup('isto não é json').ok).toBe(false)
    expect(parseBackup(JSON.stringify({ app: 'outro', version: 1 })).ok).toBe(false)
    expect(parseBackup(JSON.stringify([1, 2])).ok).toBe(false)
  })

  it('recusa versão que não conhece', () => {
    const result = parseBackup(JSON.stringify({ ...buildBackup(data, ''), version: 99 }))
    expect(result).toMatchObject({ ok: false })
  })

  it('recusa pedido com dados fora do formato', () => {
    const broken = { ...buildBackup(data, ''), orders: [{ ...order, createdDate: '02/12/2026' }] }
    expect(parseBackup(JSON.stringify(broken))).toMatchObject({ ok: false })

    const noItems = { ...buildBackup(data, ''), orders: [{ ...order, items: [] }] }
    expect(parseBackup(JSON.stringify(noItems))).toMatchObject({ ok: false })
  })

  it('recusa configuração desconhecida', () => {
    const odd = { ...buildBackup(data, ''), settings: [{ key: 'outra-coisa', value: 1 }] }
    expect(parseBackup(JSON.stringify(odd))).toMatchObject({ ok: false })
  })
})

describe('textos', () => {
  it('descreve o conteúdo do backup', () => {
    expect(describeBackupData(data)).toBe('1 pedido de 02/12/2026, 1 produto')
    expect(describeBackupData({ ...data, orders: [order, { ...order, id: 'B', createdDate: '2026-11-01' }] })).toBe(
      '2 pedidos de 01/11/2026 a 02/12/2026, 1 produto',
    )
    expect(describeBackupData({ ...data, orders: [], products: [] })).toBe('0 pedidos, 0 produtos')
  })

  it('dá nome ao arquivo com a data', () => {
    expect(backupFileName('2026-12-02')).toBe('lucro-claro-backup-2026-12-02.json')
  })
})
