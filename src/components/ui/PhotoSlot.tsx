import type { ChangeEvent } from 'react'

interface PhotoSlotProps {
  image: string | undefined
  label: string
  onFile: (file: File) => void
}

export function PhotoSlot({ image, label, onFile }: PhotoSlotProps) {
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file) onFile(file)
    event.target.value = ''
  }

  return (
    <label
      title={label}
      className="flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-surface text-center text-xs text-slate-600 focus-within:outline-2 focus-within:outline-brand-600"
    >
      {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <span>Adicionar foto</span>}
      <input type="file" accept="image/*" aria-label={label} className="sr-only" onChange={choose} />
    </label>
  )
}
