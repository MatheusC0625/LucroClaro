import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import type { CostContext } from './profit'
import { estimateUnitProfit } from './unitEstimate'

const context: CostContext = {
  products: [],
  extraCosts: [{ id: '1', name: 'Sacola', amount: 100, active: true }],
  feeSettings: [{ effectiveFrom: '2026-01-01', commissionPercent: 14, fixedFeePerItem: 400 }],
}

const realSale: Order = {
  id: '1',
  createdDate: '2026-11-10',
  status: 'completed',
  items: [{ sku: 'A', name: 'A', quantity: 1, total: 4000, payout: 2800 }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
}

const base = { context, sku: 'A', salePrice: 5000, unitCost: 1200, today: '2026-12-01' }

describe('estimateUnitProfit', () => {
  it('usa o percentual que a Shopee ficou nas vendas do próprio produto', () => {
    expect(estimateUnitProfit({ ...base, orders: [realSale] })).toEqual({ profit: 2200, basedOn: 'sales' })
  })

  it('sem vendas do produto usa as taxas cadastradas', () => {
    expect(estimateUnitProfit({ ...base, orders: [] })).toEqual({ profit: 2600, basedOn: 'settings' })
  })

  it('mostra prejuízo como número negativo', () => {
    expect(estimateUnitProfit({ ...base, orders: [], salePrice: 1500 })?.profit).toBe(-410)
  })

  it('não estima sem valor de venda ou sem nenhuma fonte de taxas', () => {
    expect(estimateUnitProfit({ ...base, orders: [], salePrice: 0 })).toBeNull()
    expect(estimateUnitProfit({ ...base, orders: [], context: { ...context, feeSettings: [] } })).toBeNull()
  })
})
