import type { FichaItem } from '../../services/invoice/ficha'
import { findPhoto, variationOf } from '../../services/invoice/photos'
import { PhotoSlot } from '../ui/PhotoSlot'
import { CopyText } from './CopyText'

interface ProductLineProps {
  item: FichaItem
  photos: Record<string, string>
  onPhoto: (item: FichaItem, file: File) => void
}

export function ProductLine({ item, photos, onPhoto }: ProductLineProps) {
  const image = findPhoto(photos, item.name, variationOf(item))
  const label = image ? `Trocar a foto de ${item.product}` : `Adicionar foto de ${item.product}`

  return (
    <div className="flex items-start gap-3">
      <PhotoSlot image={image} label={label} onFile={(file) => onPhoto(item, file)} />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-slate-900">
          <CopyText label="descrição do produto" value={item.product} />
        </p>
        <p className="text-slate-600">
          x<CopyText label="quantidade" value={item.quantity} />
          {item.unit && (
            <>
              {' '}
              · R$ <CopyText label="valor unitário" value={item.unit} /> cada
            </>
          )}
        </p>
      </div>
      {item.subtotal && (
        <p className="whitespace-nowrap font-semibold text-slate-900">
          R$ <CopyText label="total do item" value={item.subtotal} />
        </p>
      )}
    </div>
  )
}
