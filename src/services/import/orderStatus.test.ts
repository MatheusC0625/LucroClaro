import { describe, expect, it } from 'vitest'
import { parseOrderStatus } from './orderStatus'

describe('parseOrderStatus', () => {
  it('conta como venda o que já foi pago e está a caminho ou concluído', () => {
    for (const label of ['A Enviar', 'Enviado', 'Em trânsito', 'Concluído', 'Entregue']) {
      expect(parseOrderStatus(label)).toBe('completed')
    }
  })

  it('não conta pedidos cancelados, devolvidos ou ainda não pagos', () => {
    expect(parseOrderStatus('Cancelado')).toBe('cancelled')
    expect(parseOrderStatus('Devolução / Reembolso')).toBe('returned')
    expect(parseOrderStatus('Não pago')).toBe('pending')
  })

  it('devolve null quando não reconhece', () => {
    expect(parseOrderStatus('Situação nova')).toBeNull()
    expect(parseOrderStatus(null)).toBeNull()
  })
})
