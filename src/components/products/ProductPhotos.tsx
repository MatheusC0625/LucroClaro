import { useState, type ChangeEvent } from 'react'
import { listColors, type PhotoMap } from '../../services/invoice/photos'
import { PhotoSlot } from '../ui/PhotoSlot'
import { focusClass, inputClass, labelClass, secondaryButtonClass } from '../ui/styles'

export interface PhotoActions {
  photos: PhotoMap
  savePhoto: (names: string[], color: string, file: File) => void
  removePhoto: (names: string[], color: string) => void
}

interface ProductPhotosProps extends PhotoActions {
  sku: string
  name: string
  names: string[]
}

export function ProductPhotos({ sku, name, names, photos, savePhoto, removePhoto }: ProductPhotosProps) {
  const [adding, setAdding] = useState(false)
  const [color, setColor] = useState('')
  const colors = listColors(photos, names)
  const general = names.map((reportName) => photos[reportName]).find(Boolean)
  const slots = colors.length > 0 ? colors : [{ color: '', image: general ?? '' }]

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) {
      savePhoto(names, color.trim(), file)
      setColor('')
      setAdding(false)
    }
    event.target.value = ''
  }

  return (
    <div className="flex flex-col gap-2">
      <p className={labelClass}>{colors.length > 0 ? 'Fotos por cor' : 'Foto do produto'}</p>
      <ul className="flex flex-wrap items-start gap-3">
        {slots.map((slot) => (
          <li key={slot.color} className="flex w-20 flex-col items-center gap-1 text-center text-xs">
            <PhotoSlot
              image={slot.image || undefined}
              label={`${slot.image ? 'Trocar' : 'Adicionar'} foto de ${name}${slot.color && `, cor ${slot.color}`}`}
              onFile={(file) => savePhoto(names, slot.color, file)}
            />
            {slot.color && <span className="max-w-full break-words">{slot.color}</span>}
            {(slot.image || slot.color) && (
              <button
                type="button"
                className={`rounded text-slate-600 underline ${focusClass}`}
                aria-label={`Apagar ${slot.color ? `a cor ${slot.color}` : 'a foto'} de ${name}`}
                onClick={() => removePhoto(names, slot.color)}
              >
                Apagar
              </button>
            )}
          </li>
        ))}
      </ul>

      {adding ? (
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label htmlFor={`cor-${sku}`} className={labelClass}>
              Nome da cor, como está na Shopee
            </label>
            <input
              id={`cor-${sku}`}
              className={inputClass}
              value={color}
              onChange={(event) => setColor(event.target.value)}
            />
          </div>
          {color.trim() && (
            <label className={`${secondaryButtonClass} cursor-pointer focus-within:outline-2`}>
              Escolher foto
              <input type="file" accept="image/*" className="sr-only" onChange={choose} />
            </label>
          )}
          <button type="button" className={secondaryButtonClass} onClick={() => setAdding(false)}>
            Cancelar
          </button>
        </div>
      ) : (
        <button type="button" className={`self-start rounded text-sm underline ${focusClass}`} onClick={() => setAdding(true)}>
          Adicionar foto de outra cor
        </button>
      )}
    </div>
  )
}
