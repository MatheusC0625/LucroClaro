import { useState } from 'react'
import type { Order } from '../../types/order'
import type { Product } from '../../types/product'
import { MoneyInput, NameInput } from '../ui/fields'
import { cardClass, secondaryButtonClass } from '../ui/styles'
import { VersionEditor } from './VersionEditor'

interface ProductItemProps {
  product: Product
  orders: Order[]
  onSave: (product: Product) => void
}

export function ProductItem({ product, orders, onSave }: ProductItemProps) {
  const versionCount = product.versions?.length ?? 0
  const [open, setOpen] = useState(false)

  return (
    <li className={`${cardClass} flex flex-col gap-3`}>
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <div className="min-w-0 flex-1">
          <NameInput
            id={`nome-${product.sku}`}
            label="Nome do produto"
            value={product.name}
            onCommit={(name) => onSave({ ...product, name })}
          />
          <p className="mt-1 text-sm text-slate-600">Código {product.sku}</p>
        </div>
        {versionCount === 0 ? (
          <div className="md:w-48">
            <MoneyInput
              id={`custo-${product.sku}`}
              label="Custo de 1 unidade"
              value={product.unitCost}
              onCommit={(unitCost) => onSave({ ...product, unitCost })}
            />
          </div>
        ) : (
          <p className="text-sm text-slate-600 md:w-48">O custo é o de cada versão.</p>
        )}
      </div>
      <div>
        <button
          type="button"
          className={secondaryButtonClass}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? 'Fechar versões' : versionCount > 0 ? `Ver versões (${versionCount})` : 'Tem versões diferentes?'}
        </button>
      </div>
      {open && (
        <VersionEditor sku={product.sku} name={product.name} product={product} orders={orders} onSave={onSave} />
      )}
    </li>
  )
}
