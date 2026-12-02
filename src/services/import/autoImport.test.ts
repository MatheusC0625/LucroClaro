import { describe, expect, it } from 'vitest'
import { canImportAutomatically } from './autoImport'
import { suggestMapping } from './columns'
import { normalizeOrders } from './normalizeOrders'

const headers = [
  'Ver',
  'ID do pedido',
  'SKU',
  'Nome do produto',
  'Data de criação do pedido',
  'Quantia total lançada (R$)',
  'Preço do produto',
]
const rows = [['Sku', 'PED-A', '1', 'Produto', '2026-11-02', 20.08, 30.72]]

describe('relatório de Pedidos', () => {
  const orderHeaders = [
    'ID do pedido',
    'Status do pedido',
    'Data de criação do pedido',
    'Nome do Produto',
    'Número de referência SKU',
    'Quantidade',
    'Subtotal do produto',
    'Taxa de transação',
    'Taxa de comissão líquida',
    'Taxa de serviço líquida',
  ]
  const orderRows = [['PED-1', 'A Enviar', '2026-12-02 13:37', 'Chinelo', '', '2', '65.80', '0', '13.16', '9.00']]

  it('importa direto, com quantidade e situação', () => {
    const mapping = suggestMapping(orderHeaders)
    const result = normalizeOrders(orderRows, mapping)

    expect(canImportAutomatically(mapping, result)).toBe(true)
    expect(result.quantityAssumed).toBe(false)
  })

  it('conta o pedido a enviar como venda e estima o valor depois das taxas', () => {
    const [order] = normalizeOrders(orderRows, suggestMapping(orderHeaders)).orders

    expect(order).toMatchObject({ id: 'PED-1', status: 'completed', createdDate: '2026-12-02', settled: false })
    expect(order.items[0]).toEqual({ sku: 'Chinelo', name: 'Chinelo', quantity: 2, total: 6580, payout: 4364 })
  })

  it('não conta pedido cancelado como venda', () => {
    const rows = [['PED-2', 'Cancelado', '2026-12-02 10:00', 'Chinelo', '', '1', '32.90', '0', '6.58', '4.50']]
    const [order] = normalizeOrders(rows, suggestMapping(orderHeaders)).orders

    expect(order.status).toBe('cancelled')
  })

  it('não usa as taxas quando o pedido tem mais de um produto', () => {
    const rows = [
      ['PED-3', 'A Enviar', '2026-12-02 10:00', 'Chinelo', '', '1', '32.90', '0', '6.58', '4.50'],
      ['PED-3', 'A Enviar', '2026-12-02 10:00', 'Babuche', '', '1', '39.90', '0', '6.58', '4.50'],
    ]
    const result = normalizeOrders(rows, suggestMapping(orderHeaders))

    expect(result.orders[0].items.every((item) => item.payout === undefined)).toBe(true)
    expect(result.warnings[0]).toContain('mais de um produto')
  })
})

describe('canImportAutomatically', () => {
  it('importa direto o relatório Minha Renda reconhecido', () => {
    const mapping = suggestMapping(headers)
    expect(canImportAutomatically(mapping, normalizeOrders(rows, mapping))).toBe(true)
  })

  it('pede ajuda quando falta uma coluna obrigatória', () => {
    const mapping = suggestMapping(['Coluna A'])
    expect(canImportAutomatically(mapping, null)).toBe(false)
  })

  it('pede conferência quando não acha o valor que caiu na carteira', () => {
    const mapping = suggestMapping(headers.filter((header) => !header.startsWith('Quantia')))
    const result = normalizeOrders(rows, mapping)
    expect(canImportAutomatically(mapping, result)).toBe(false)
  })

  it('não importa direto um arquivo sem nenhum pedido', () => {
    const mapping = suggestMapping(headers)
    expect(canImportAutomatically(mapping, normalizeOrders([], mapping))).toBe(false)
  })
})
