import { formatCpf, orderSubtotalCents, type FichaItem, type FichaOrder } from '../../services/invoice/ficha'
import { CopyText } from './CopyText'
import { InfoSection } from './InfoSection'
import { ProductLine } from './ProductLine'

interface OrderInfoProps {
  order: FichaOrder
  photos: Record<string, string>
  onPhoto: (item: FichaItem, file: File) => void
}

export function OrderInfo({ order, photos, onPhoto }: OrderInfoProps) {
  const addressParts = [
    { label: 'rua', value: order.street },
    { label: 'número', value: order.number },
    { label: 'complemento', value: order.complement },
    { label: 'bairro', value: order.district },
    { label: 'cidade', value: order.city },
    { label: 'UF', value: order.state },
    { label: 'CEP', value: order.cep },
  ].filter((part) => part.value)
  const total = order.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)

  const cents = orderSubtotalCents(order)
  const subtotal = cents === null ? '' : (cents / 100).toFixed(2).replace('.', ',')

  return (
    <div className="flex flex-col gap-5">
      <InfoSection icon="hash" title="ID do Pedido">
        <CopyText label="ID do pedido" value={order.id} />
      </InfoSection>

      <InfoSection icon="pin" title="Endereço de entrega">
        <p>
          <CopyText label="nome" value={order.name} />
          {order.phone && <span>, {order.phone}</span>}
        </p>
        {order.street ? (
          <p>
            {addressParts.map((part, index) => (
              <span key={part.label}>
                <CopyText label={part.label} value={part.value} />
                {index < addressParts.length - 1 && ', '}
              </span>
            ))}
          </p>
        ) : (
          <>
            <p>
              <CopyText label="endereço completo" value={order.address} />
            </p>
            <p className="text-amber-800">Não consegui separar rua e número deste endereço.</p>
          </>
        )}
      </InfoSection>

      <InfoSection icon="idcard" title="CPF">
        <CopyText label="CPF" value={order.cpf} shown={formatCpf(order.cpf)} />
      </InfoSection>

      <InfoSection icon="truck" title="Informação de logística">
        {order.carrier && (
          <p>
            <strong className="text-slate-900">Pacote 1:</strong> {order.carrier}
          </p>
        )}
        <ul className="mt-2 flex flex-col gap-3">
          {order.items.map((item, index) => (
            <li key={`${item.product}-${index}`}>
              <ProductLine item={item} photos={photos} onPhoto={onPhoto} />
            </li>
          ))}
        </ul>
        <p className="mt-2 text-slate-600">
          Total de {total} {total === 1 ? 'produto' : 'produtos'}
        </p>
      </InfoSection>

      {(subtotal || order.total || order.freight) && (
        <InfoSection icon="receipt" title="Valores">
          {subtotal && (
            <p>
              Subtotal dos produtos: R$ <CopyText label="subtotal dos produtos" value={subtotal} />
            </p>
          )}
          {order.total && (
            <p>
              Valor total: R$ <CopyText label="valor total" value={order.total} />
            </p>
          )}
          {order.freight && (
            <p>
              Frete pago: R$ <CopyText label="frete pago" value={order.freight} />
            </p>
          )}
        </InfoSection>
      )}
    </div>
  )
}
