export type PhotoMap = Record<string, string>

export interface ColorPhoto {
  color: string
  image: string
}

const SIZE = /^(\d{2}([/-]\d{2})?|PP|P|M|G|GG|XG|XGG|U|Único)$/i

export function colorOf(variation: string): string {
  return variation
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && !SIZE.test(part))
    .join(', ')
}

export function variationOf(item: { product: string; name: string }): string {
  return item.product === item.name ? '' : item.product.slice(item.name.length + 3)
}

export function photoKey(name: string, color: string): string {
  return color ? `${name} - ${color}` : name
}

const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()

export const sameColor = (a: string, b: string) => plain(a) === plain(b)

export function colorFromKey(key: string, name: string): string | null {
  if (key === name) return ''
  const prefix = `${name} - `
  return key.startsWith(prefix) ? colorOf(key.slice(prefix.length)) : null
}

export function listColors(photos: PhotoMap, names: string[]): ColorPhoto[] {
  const found = new Map<string, ColorPhoto>()
  for (const [key, image] of Object.entries(photos)) {
    for (const name of names) {
      const color = colorFromKey(key, name)
      if (!color) continue
      const current = found.get(plain(color))
      if (!current) found.set(plain(color), { color, image })
      else if (image && (!current.image || key === photoKey(name, color))) current.image = image
    }
  }
  return [...found.values()].sort((a, b) => a.color.localeCompare(b.color, 'pt-BR'))
}

export function findPhoto(photos: PhotoMap, name: string, variation: string): string | undefined {
  const color = colorOf(variation)
  if (!color) return photos[name] || undefined
  return listColors(photos, [name]).find((entry) => sameColor(entry.color, color))?.image || undefined
}
