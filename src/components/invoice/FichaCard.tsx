import { formatShipBy, type FichaOrder } from '../../services/invoice/ficha'
import { cardClass } from '../ui/styles'
import { CopyField } from './CopyField'

interface FichaCardProps {
  order: FichaOrder
  position: number
  done: boolean
  onToggle: (done: boolean) => void
}

const groupTitle = 'mt-4 text-xs font-semibold uppercase tracking-wide text-slate-600'

export function FichaCard({ order, position, done, onToggle }: FichaCardProps) {
  return (
    <article className={`${cardClass} ${done ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">
          {position}. Pedido {order.id}
        </h2>
        {order.shipBy && (
          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-sm text-amber-900">
            Enviar até {formatShipBy(order.shipBy)}
          </span>
        )}
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            className="h-5 w-5 accent-brand-600"
            checked={done}
            onChange={(event) => onToggle(event.target.checked)}
          />
          Nota emitida
        </label>
      </div>

      <h3 className={groupTitle}>Destinatário</h3>
      <dl>
        <CopyField label="CPF" value={order.cpf} />
        <CopyField label="Nome" value={order.name} />
      </dl>

      <h3 className={groupTitle}>Endereço</h3>
      <dl>
        <CopyField label="CEP" value={order.cep} />
        <CopyField label="Rua" value={order.street} />
        <CopyField label="Número" value={order.number} />
        <CopyField label="Complemento" value={order.complement} />
        <CopyField label="Bairro" value={order.district} />
        <CopyField label="Cidade" value={order.city} />
        <CopyField label="UF" value={order.state} />
        <CopyField label="Endereço completo" value={order.address} />
      </dl>
      {!order.street && (
        <p className="mt-2 text-sm text-amber-800">
          Não consegui separar rua e número deste endereço. Use o endereço completo.
        </p>
      )}

      {order.items.map((item, index) => (
        <div key={`${item.product}-${index}`}>
          <h3 className={groupTitle}>{order.items.length > 1 ? `Produto ${index + 1}` : 'Produto'}</h3>
          <dl>
            <CopyField label="Descrição" value={item.product} />
            <CopyField label="Quantidade" value={item.quantity} />
            <CopyField label="Valor unitário" value={item.unit} />
            <CopyField label="Total do item" value={item.subtotal} />
          </dl>
        </div>
      ))}

      <h3 className={groupTitle}>Valores do pedido</h3>
      <dl>
        <CopyField label="Frete pago" value={order.freight} />
        <CopyField label="Valor total" value={order.total} />
      </dl>
    </article>
  )
}
