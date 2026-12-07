import { describe, expect, it } from 'vitest'
import { buildFicha, formatShipBy, splitAddress, stateCode } from './ficha'

const headers = [
  'ID do pedido', 'Status do pedido', 'Data prevista de envio', 'Nome do Produto', 'Nome da variação',
  'Preço acordado', 'Quantidade', 'Subtotal do produto', 'Valor Total', 'Taxa de envio pagas pelo comprador',
  'Nome do destinatário', 'CPF do Comprador', 'Endereço de entrega', 'Cidade', 'Bairro', 'Cidade', 'UF', 'CEP',
]

const row = (id: string, ship: string, status = 'A Enviar', quantity = '1') => [
  id, status, ship, 'Chinelo Exemplo', 'Preto,35/36', '32.90', quantity, '32.90', '32.90', '0.00',
  'Pessoa Inventada', '111.444.777-35', 'Rua das Flores, 123, Casa 2, Centro, Campinas, São Paulo, 13010000', '',
  'Centro', 'Campinas', 'São Paulo', '13010-000',
]

describe('splitAddress', () => {
  it('separa rua, número, complemento, cidade e estado', () => {
    expect(splitAddress('Rua A, 10, Bloco B, Centro, Campinas, São Paulo, 13010000', 'Centro')).toEqual({
      street: 'Rua A',
      number: '10',
      complement: 'Bloco B',
      city: 'Campinas',
      state: 'São Paulo',
    })
  })

  it('não adivinha quando o endereço vem em outro formato', () => {
    expect(splitAddress('Rua sem vírgulas 10', 'Centro')).toBeNull()
  })
})

describe('stateCode e formatShipBy', () => {
  it('troca o nome do estado pela sigla', () => {
    expect(stateCode('São Paulo')).toBe('SP')
    expect(stateCode('mato grosso do sul')).toBe('MS')
    expect(stateCode('rj')).toBe('RJ')
    expect(stateCode('Outro Lugar')).toBe('Outro Lugar')
  })

  it('escreve o prazo de envio em português', () => {
    expect(formatShipBy('2026-12-07 23:59')).toBe('07/12/2026 às 23:59')
    expect(formatShipBy('2026-12-07')).toBe('07/12/2026')
  })
})

describe('buildFicha', () => {
  const orders = buildFicha(headers, [
    row('B', '2026-12-09 23:59'),
    row('A', '2026-12-07 23:59'),
    row('A', '2026-12-07 23:59', 'A Enviar', '2'),
    row('C', '2026-12-08 23:59', 'Cancelado'),
  ])

  it('agrupa por pedido, tira cancelados e ordena pelo prazo de envio', () => {
    expect(orders.map((order) => [order.id, order.items.length])).toEqual([['A', 2], ['B', 1]])
  })

  it('prepara os campos para digitar', () => {
    expect(orders[0]).toMatchObject({
      cpf: '11144477735',
      cep: '13010000',
      street: 'Rua das Flores',
      number: '123',
      complement: 'Casa 2',
      district: 'Centro',
      city: 'Campinas',
      state: 'SP',
      total: '32,90',
      freight: '0,00',
    })
    expect(orders[0].items[0]).toEqual({
      product: 'Chinelo Exemplo - Preto,35/36',
      name: 'Chinelo Exemplo',
      quantity: '1',
      unit: '32,90',
      subtotal: '32,90',
    })
  })

  it('recusa um relatório que não é o de Pedidos', () => {
    expect(() => buildFicha(['ID do pedido', 'Preço do produto'], [])).toThrow('relatório de Pedidos')
  })
})
