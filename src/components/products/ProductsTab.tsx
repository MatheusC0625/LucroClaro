import { useState, type FormEvent } from 'react'
import { useProductPhotos } from '../../hooks/useProductPhotos'
import type { UnregisteredProduct } from '../../services/calculations/catalog'
import type { CostContext } from '../../services/calculations/profit'
import { parseCurrencyInput } from '../../services/format/currency'
import type { Order } from '../../types/order'
import type { Product } from '../../types/product'
import { Modal } from '../ui/Modal'
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/styles'
import { ProductItem } from './ProductItem'
import { UnregisteredRow } from './UnregisteredRow'

interface ProductsTabProps {
  products: Product[]
  unregistered: UnregisteredProduct[]
  orders: Order[]
  context: CostContext
  onSave: (product: Product) => void
}

function AddProductForm({
  products,
  onSave,
  onClose,
}: {
  products: Product[]
  onSave: (product: Product) => void
  onClose: () => void
}) {
  const [sku, setSku] = useState('')
  const [name, setName] = useState('')
  const [cost, setCost] = useState('')
  const [sale, setSale] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const cleanSku = sku.trim()
    const cleanName = name.trim()
    const cents = parseCurrencyInput(cost)
    const saleCents = sale.trim() === '' ? undefined : parseCurrencyInput(sale)

    if (!cleanSku || !cleanName) {
      setError('Preencha o código e o nome do produto.')
    } else if (cents === null || saleCents === null) {
      setError('Digite os valores como 12,50.')
    } else if (products.some((product) => product.sku === cleanSku)) {
      setError('Já existe um produto com esse código.')
    } else {
      onSave({ sku: cleanSku, name: cleanName, unitCost: cents, salePrice: saleCents })
      onClose()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-4 md:items-end">
      <div>
        <label htmlFor="novo-sku" className={labelClass}>
          Código (SKU)
        </label>
        <input id="novo-sku" className={inputClass} value={sku} onChange={(e) => setSku(e.target.value)} />
      </div>
      <div className="md:col-span-3">
        <label htmlFor="novo-nome" className={labelClass}>
          Nome do produto
        </label>
        <input id="novo-nome" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="novo-custo" className={labelClass}>
          Valor de compra
        </label>
        <input
          id="novo-custo"
          className={inputClass}
          inputMode="decimal"
          placeholder="12,00"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
      </div>
      <div className="md:col-span-2">
        <label htmlFor="novo-venda" className={labelClass}>
          Valor de venda (opcional)
        </label>
        <input
          id="novo-venda"
          className={inputClass}
          inputMode="decimal"
          placeholder="39,90"
          value={sale}
          onChange={(e) => setSale(e.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700 md:col-span-4">
          {error}
        </p>
      )}
      <div className="mt-2 flex flex-wrap justify-end gap-2 md:col-span-4">
        <button type="button" className={secondaryButtonClass} onClick={onClose}>
          Cancelar
        </button>
        <button type="submit" className={primaryButtonClass}>
          Adicionar produto
        </button>
      </div>
    </form>
  )
}

export function ProductsTab({ products, unregistered, orders, context, onSave }: ProductsTabProps) {
  const [adding, setAdding] = useState(false)
  const photoActions = useProductPhotos()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-prose text-slate-700">
          Informe o valor de compra de cada produto: é com ele que o Lucro Claro descobre quanto sobrou de
          verdade. Com o valor de venda, o app mostra quanto deve sobrar em cada venda.
        </p>
        <button type="button" className={primaryButtonClass} onClick={() => setAdding(true)}>
          Adicionar produto
        </button>
      </div>

      {adding && (
        <Modal title="Adicionar produto" onClose={() => setAdding(false)}>
          <AddProductForm products={products} onSave={onSave} onClose={() => setAdding(false)} />
        </Modal>
      )}

      {unregistered.length > 0 && (
        <section aria-labelledby="sem-custo">
          <h2 id="sem-custo" className="text-lg font-semibold">
            Falta o valor de compra destes produtos
          </h2>
          <p className="mt-1 max-w-prose text-sm text-slate-700">
            Você vendeu estes produtos, mas ainda não disse quanto custam. Até lá
            o lucro deles é calculado com custo zero e aparece maior do que é.
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {unregistered.map((item) => (
              <UnregisteredRow key={item.sku} item={item} onSave={onSave} />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="meus-produtos">
        <h2 id="meus-produtos" className="text-lg font-semibold">
          Meus produtos
        </h2>
        {photoActions.error && (
          <p role="alert" className="mt-2 text-sm text-red-700">
            {photoActions.error}
          </p>
        )}
        {products.length === 0 ? (
          <p className="mt-2 text-slate-600">Nenhum produto cadastrado ainda.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {products.map((product) => (
              <ProductItem
                key={product.sku}
                product={product}
                orders={orders}
                context={context}
                onSave={onSave}
                photoActions={photoActions}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
