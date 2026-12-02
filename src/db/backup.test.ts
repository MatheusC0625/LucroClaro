import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import type { Order } from '../types/order'
import { exportAll, restoreAll } from './backup'
import { LucroClaroDatabase } from './database'

const order = (id: string): Order => ({
  id,
  createdDate: '2026-12-02',
  status: 'completed',
  items: [{ sku: 'P', name: 'Produto', quantity: 1, total: 1000 }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
})

describe('backup do banco', () => {
  it('exporta tudo e restaura em outro navegador', async () => {
    const from = new LucroClaroDatabase('backup-origem')
    await from.orders.bulkPut([order('A'), order('B')])
    await from.products.put({ sku: 'P', name: 'Produto', unitCost: 500 })
    await from.extraCosts.put({ id: 'x', name: 'Sacola', amount: 80, active: true })
    await from.feeSettings.put({ effectiveFrom: '2026-10-01', commissionPercent: 20, fixedFeePerItem: 450 })
    await from.settings.put({ key: 'goal', value: { metric: 'profit', dailyTarget: 100, monthlyTarget: 2000 } })
    await from.settings.put({ key: 'demo-seeded', value: true })

    const data = await exportAll(from)
    expect(data.settings.map((setting) => setting.key)).toEqual(['goal'])

    const to = new LucroClaroDatabase('backup-destino')
    await restoreAll(to, data)
    expect(await exportAll(to)).toEqual(data)
  })

  it('restaurar substitui o que já existia', async () => {
    const db = new LucroClaroDatabase('backup-substitui')
    await db.orders.bulkPut([order('VELHO')])
    await db.products.put({ sku: 'X', name: 'Antigo', unitCost: 1 })

    await restoreAll(db, { orders: [order('NOVO')], products: [], extraCosts: [], feeSettings: [], settings: [] })

    expect((await db.orders.toArray()).map((item) => item.id)).toEqual(['NOVO'])
    expect(await db.products.count()).toBe(0)
  })
})
