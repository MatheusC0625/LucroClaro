import type { OrderStatus } from '../../types/order'
import { normalizeHeader } from './columns'

export function parseOrderStatus(text: string | null): OrderStatus | null {
  if (!text) return null
  const label = normalizeHeader(text)

  if (label.includes('cancel')) return 'cancelled'
  if (label.includes('devol') || label.includes('reembols')) return 'returned'
  if (label.includes('nao pago') || label.includes('aguardando') || label.includes('pendente')) return 'pending'
  if (/(enviar|enviado|transito|entreg|conclu|completo|pago)/.test(label)) return 'completed'
  return null
}
