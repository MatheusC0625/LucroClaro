import { useState } from 'react'
import type { CostContext } from '../../services/calculations/profit'
import type { Order } from '../../types/order'
import type { Product } from '../../types/product'
import { MoneyInput, NameInput } from '../ui/fields'
import { ProductPhotos, type PhotoActions } from './ProductPhotos'
import { cardClass, secondaryButtonClass } from '../ui/styles'
import { UnitEstimateText } from './UnitEstimateText'
import { VersionEditor } from './VersionEditor'

interface ProductItemProps {
  product: Product
  orders: Order[]
  context: CostContext
  onSave: (product: Product) => void
  photoActions: PhotoActions
}

export function ProductItem({ product, orders, context, onSave, photoActions }: ProductItemProps) {
  const reportNames = [
    ...new Set(orders.flatMap((order) => order.items.filter((item) => item.sku === product.sku).map((item) => item.name))),
  ]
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
          <div className="grid grid-cols-2 gap-3 md:w-80">
            <MoneyInput
              id={`custo-${product.sku}`}
              label="Valor de compra"
              value={product.unitCost}
              onCommit={(unitCost) => onSave({ ...product, unitCost })}
            />
            <MoneyInput
              id={`venda-${product.sku}`}
              label="Venda (opcional)"
              value={product.salePrice ?? 0}
              onCommit={(salePrice) => onSave({ ...product, salePrice: salePrice === 0 ? undefined : salePrice })}
            />
          </div>
        ) : (
          <p className="text-sm text-slate-600 md:w-80">Os valores são os de cada versão.</p>
        )}
      </div>
      {versionCount === 0 && (
        <UnitEstimateText
          orders={orders}
          context={context}
          sku={product.sku}
          salePrice={product.salePrice}
          unitCost={product.unitCost}
        />
      )}
      <ProductPhotos
        sku={product.sku}
        name={product.name}
        names={reportNames.length > 0 ? reportNames : [product.name]}
        {...photoActions}
      />
      <div>
        <button
          type="button"
          className={secondaryButtonClass}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? 'Fechar versões' : versionCount > 0 ? `Ver versões (${versionCount})` : 'Separar versões com preços diferentes'}
        </button>
      </div>
      {open && (
        <VersionEditor
          sku={product.sku}
          name={product.name}
          product={product}
          orders={orders}
          context={context}
          onSave={onSave}
        />
      )}
    </li>
  )
}
