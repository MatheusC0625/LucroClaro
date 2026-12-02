import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import { mergeImportedOrders } from './mergeOrders'

const order = (id: string, extra: Partial<Order> = {}, item: Partial<Order['items'][number]> = {}): Order => ({
  id,
  createdDate: '2026-12-02',
  status: 'completed',
  items: [{ sku: 'Chinelo', name: 'Chinelo', quantity: 1, total: 3290, ...item }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
  ...extra,
})

describe('mergeImportedOrders', () => {
  it('não troca o valor real da Minha Renda por uma estimativa do relatório de pedidos', () => {
    const real = order('A', { settled: true }, { payout: 2182 })
    const estimate = order('A', { settled: false }, { payout: 2182 })

    expect(mergeImportedOrders([estimate], [real])).toEqual({ orders: [], kept: 1 })
  })

  it('protege também pedidos guardados antes de existir a marca de pagamento', () => {
    const legacy = order('A', {}, { payout: 2182 })

    expect(mergeImportedOrders([order('A', { settled: false })], [legacy]).kept).toBe(1)
  })

  it('atualiza pedidos que ainda eram estimativa', () => {
    const before = order('A', { settled: false, status: 'completed' }, { payout: 2000 })
    const now = order('A', { settled: false, status: 'cancelled' })

    expect(mergeImportedOrders([now], [before])).toEqual({ orders: [now], kept: 0 })
  })

  it('a Minha Renda sempre vale mais que o que já estava guardado', () => {
    const estimate = order('A', { settled: false }, { payout: 2000 })
    const real = order('A', { settled: true }, { payout: 2182 })

    expect(mergeImportedOrders([real], [estimate]).orders).toEqual([real])
  })

  it('liga o produto pelo nome ao código que já existe nos pedidos guardados', () => {
    const known = order('B', { settled: true }, { sku: '58269306411', name: 'Chinelo', payout: 2182 })
    const merged = mergeImportedOrders([order('C', { settled: false })], [known])

    expect(merged.orders[0].items[0].sku).toBe('58269306411')
  })

  it('mantém o nome como código quando o produto é novo', () => {
    expect(mergeImportedOrders([order('C', { settled: false })], []).orders[0].items[0].sku).toBe('Chinelo')
  })
})
