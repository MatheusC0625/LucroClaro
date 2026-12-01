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
