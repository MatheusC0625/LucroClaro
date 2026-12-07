import type { ChangeEvent } from 'react'
import type { FichaItem } from '../../services/invoice/ficha'
import { CopyText } from './CopyText'

interface ProductLineProps {
  item: FichaItem
  photos: Record<string, string>
  onPhoto: (item: FichaItem, file: File) => void
}

export function ProductLine({ item, photos, onPhoto }: ProductLineProps) {
  const image = photos[item.product] ?? photos[item.name]
  const label = image ? `Trocar a foto de ${item.product}` : `Adicionar foto de ${item.product}`

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) onPhoto(item, file)
    event.target.value = ''
  }

  return (
    <div className="flex items-start gap-3">
      <label
        title={label}
        className="flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-surface text-center text-xs text-slate-600 focus-within:outline-2 focus-within:outline-brand-600"
      >
        {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <span>Adicionar foto</span>}
        <input type="file" accept="image/*" aria-label={label} className="sr-only" onChange={choose} />
      </label>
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
