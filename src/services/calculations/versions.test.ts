import { describe, expect, it } from 'vitest'
import type { Order } from '../../types/order'
import type { Product } from '../../types/product'
import { calculateOrderProfit, type CostContext } from './profit'
import { summarizeByProduct } from './ranking'
import { countSalesByVersion, findSoldPrices, getUnitPrice, pickVersion } from './versions'

const babuche: Product = {
  sku: 'BAB',
  name: 'Babuche Rosê',
  unitCost: 1000,
  versions: [
    { id: 'sem', name: 'Sem botons', salePrice: 4400, unitCost: 1200 },
    { id: 'com', name: 'Com botons', salePrice: 5200, unitCost: 1800 },
  ],
}

const sale = (id: string, total: number, quantity = 1): Order => ({
  id,
  createdDate: '2026-11-10',
  status: 'completed',
  items: [{ sku: 'BAB', name: 'Babuche Rosê', quantity, total }],
  shippingPaidBySeller: 0,
  source: 'spreadsheet',
})

const context: CostContext = { products: [babuche], extraCosts: [], feeSettings: [] }

describe('pickVersion', () => {
  it('escolhe a versão com o preço de venda mais próximo', () => {
    expect(pickVersion(babuche.versions, 4432)?.name).toBe('Sem botons')
    expect(pickVersion(babuche.versions, 5172)?.name).toBe('Com botons')
    expect(pickVersion(babuche.versions, 3990)?.name).toBe('Sem botons')
  })

  it('no empate fica com a primeira cadastrada', () => {
    expect(pickVersion(babuche.versions, 4800)?.id).toBe('sem')
  })

  it('sem versões não escolhe nada', () => {
    expect(pickVersion(undefined, 4400)).toBeUndefined()
    expect(pickVersion([], 4400)).toBeUndefined()
  })
})

describe('getUnitPrice', () => {
  it('divide o total da linha pela quantidade', () => {
    expect(getUnitPrice({ sku: 'A', name: 'A', quantity: 2, total: 8800 })).toBe(4400)
  })
})

describe('lucro por versão', () => {
  it('usa o custo da versão que combina com a venda', () => {
    expect(calculateOrderProfit(sale('1', 4400), context).productCosts).toBe(1200)
    expect(calculateOrderProfit(sale('2', 5200), context).productCosts).toBe(1800)
    expect(calculateOrderProfit(sale('3', 8800, 2), context).productCosts).toBe(2400)
  })

  it('sem versões continua usando o custo do produto', () => {
    const plain = { ...context, products: [{ ...babuche, versions: [] }] }
    expect(calculateOrderProfit(sale('1', 5200), plain).productCosts).toBe(1000)
  })

  it('mostra cada versão separada, com o nome dela', () => {
    const result = summarizeByProduct([sale('1', 4400), sale('2', 5200), sale('3', 5200)], context)

    expect(result.map((p) => [p.versionName, p.unitsSold, p.profit])).toEqual([
      ['Sem botons', 1, 3200],
      ['Com botons', 2, 6800],
    ])
    expect(new Set(result.map((p) => p.key)).size).toBe(2)
    expect(result.every((p) => p.sku === 'BAB')).toBe(true)
  })
})

describe('findSoldPrices e countSalesByVersion', () => {
  const orders = [sale('1', 4400), sale('2', 5172), sale('3', 4432), sale('4', 5172), { ...sale('5', 9999), status: 'cancelled' as const }]

  it('lista os preços já vendidos, do menor para o maior', () => {
    expect(findSoldPrices(orders, 'BAB')).toEqual([
      { price: 4400, units: 1 },
      { price: 4432, units: 1 },
      { price: 5172, units: 2 },
    ])
  })

  it('conta quantas vendas caíram em cada versão e a faixa de preço', () => {
    const counted = countSalesByVersion(orders, babuche)
    expect(counted.get('sem')).toEqual({ units: 2, lowestPrice: 4400, highestPrice: 4432 })
    expect(counted.get('com')).toEqual({ units: 2, lowestPrice: 5172, highestPrice: 5172 })
  })
})
