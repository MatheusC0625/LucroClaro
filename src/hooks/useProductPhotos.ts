import { useEffect, useMemo, useState } from 'react'
import { resizeImage } from '../components/invoice/resizeImage'
import { getDatabase } from '../db/databases'
import { createInvoiceStore } from '../db/invoices'
import type { PhotoMap } from '../services/invoice/photos'
import { useDataMode } from './useDataMode'

export function useProductPhotos() {
  const { mode } = useDataMode()
  const store = useMemo(() => createInvoiceStore(getDatabase(mode)), [mode])
  const [photos, setPhotos] = useState<PhotoMap>({})
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    store.photos().then((saved) => {
      if (!cancelled) setPhotos(saved)
    })
    return () => {
      cancelled = true
    }
  }, [store])

  async function savePhoto(names: string[], color: string, file: File) {
    setError(null)
    try {
      const image = await resizeImage(file)
      for (const name of names) await store.setPhoto(name, color, image)
      setPhotos(await store.photos())
    } catch {
      setError('Não consegui usar essa foto. Tente um arquivo JPG ou PNG.')
    }
  }

  async function removePhoto(names: string[], color: string) {
    for (const name of names) await store.removePhoto(name, color)
    setPhotos(await store.photos())
  }

  return { photos, error, savePhoto, removePhoto }
}
