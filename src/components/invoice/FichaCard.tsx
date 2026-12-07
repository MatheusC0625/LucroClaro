import { formatShipBy, type FichaItem, type FichaOrder } from '../../services/invoice/ficha'
import type { InvoiceRecord } from '../../types/invoice'
import { cardClass } from '../ui/styles'
import { OrderInfo } from './OrderInfo'
import { XmlBox, type XmlFile } from './XmlBox'

interface FichaCardProps {
  order: FichaOrder
  position: number
  done: boolean
  onToggle: (done: boolean) => void
  photos: Record<string, string>
  onPhoto: (item: FichaItem, file: File) => void
  invoice: InvoiceRecord | undefined
  usedKeys: string[]
  onSaveXml: (file: XmlFile) => void
  onRemoveXml: () => void
}

export function FichaCard({
  order,
  position,
  done,
  onToggle,
  photos,
  onPhoto,
  invoice,
  usedKeys,
  onSaveXml,
  onRemoveXml,
}: FichaCardProps) {
  return (
    <article className={`${cardClass} !p-6 ${done ? 'opacity-60' : ''}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <h2 className="font-semibold">Pedido {position}</h2>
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

      <OrderInfo order={order} photos={photos} onPhoto={onPhoto} />

      <XmlBox
        orderDocument={order.cpf}
        usedKeys={usedKeys}
        saved={invoice}
        onSave={onSaveXml}
        onRemove={onRemoveXml}
      />
    </article>
  )
}
