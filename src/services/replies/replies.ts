import { TEMPLATES } from './templates'
import type { Media, ReplyFilter, ReplySettings, ReplyTemplate, Topic } from './types'

export const MEDIA_OPTIONS: { value: Media; label: string }[] = [
  { value: 'sem-texto', label: 'Só estrelas' },
  { value: 'texto', label: 'Com texto' },
  { value: 'foto', label: 'Com foto' },
  { value: 'video', label: 'Com vídeo' },
]

export const TOPIC_OPTIONS: { value: Topic; label: string }[] = [
  { value: 'produto', label: 'Produto' },
  { value: 'entrega', label: 'Entrega' },
  { value: 'tamanho', label: 'Tamanho' },
  { value: 'cor', label: 'Cor' },
  { value: 'defeito', label: 'Defeito' },
  { value: 'demora', label: 'Demora' },
  { value: 'embalagem', label: 'Embalagem' },
]

export const STAR_OPTIONS = [5, 4, 3, 2, 1]

const MAX_STORE = 40
const MAX_EMOJI = 3

export function cleanSettings(value: unknown): ReplySettings {
  const raw = (value ?? {}) as Partial<Record<keyof ReplySettings, unknown>>
  const store = typeof raw.store === 'string' ? raw.store.replace(/[{}|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_STORE) : ''
  const emojiText = typeof raw.emoji === 'string' ? raw.emoji.replace(/\s+/g, '') : ''
  const emoji = [...new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }).segment(emojiText)]
    .slice(0, MAX_EMOJI)
    .map((part) => part.segment)
    .join('')
  return { store, emoji }
}

export function renderReply(text: string, settings: ReplySettings): string {
  const { store, emoji } = cleanSettings(settings)
  return text
    .replace(/\{loja\|([^}]*)\}/g, (_, fallback: string) => store || fallback)
    .replace(/\{loja\}/g, () => store)
    .replace(/\s*\{emoji\}/g, () => (emoji ? ` ${emoji}` : ''))
    .replace(/ {2,}/g, ' ')
    .replace(/\s+([.!?,])/g, '$1')
    .trim()
}

function fitsMedia(template: ReplyTemplate, media: Media | null): 0 | 1 | 2 {
  if (media === null) return 1
  if (template.fits.includes(media)) return 2
  if ((media === 'foto' || media === 'video') && template.fits.includes('texto')) return 1
  return 0
}

export function filterReplies(filter: ReplyFilter, templates: ReplyTemplate[] = TEMPLATES): ReplyTemplate[] {
  return templates
    .map((template, index) => ({ template, index, match: fitsMedia(template, filter.media) }))
    .filter(
      ({ template, match }) =>
        match > 0 &&
        (filter.stars === null || template.stars.includes(filter.stars)) &&
        (filter.topic === null || template.topic === filter.topic),
    )
    .sort((a, b) => b.match - a.match || a.index - b.index)
    .map(({ template }) => template)
}
