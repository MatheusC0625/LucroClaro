import { useEffect, useState } from 'react'
import { PageHeader } from '../components/ui/PageHeader'
import { cardClass, focusClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass, sectionTitleClass } from '../components/ui/styles'
import { useReplySettings } from '../hooks/useReplySettings'
import { cleanSettings, filterReplies, MEDIA_OPTIONS, renderReply, STAR_OPTIONS, TOPIC_OPTIONS } from '../services/replies/replies'
import type { Media, ReplySettings, Topic } from '../services/replies/types'

const EMOJIS = ['😊', '💛', '🙏', '✨', '🌸', '🛍️']

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium ${focusClass} ${
        active ? 'border-transparent bg-action text-action-text' : 'border-slate-200 bg-surface text-slate-800 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  )
}

function Group<T extends string | number>({ label, options, value, onChange, all }: {
  label: string
  options: { value: T; label: string }[]
  value: T | null
  onChange: (value: T | null) => void
  all: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <p className={labelClass}>{label}</p>
      <div className="flex flex-wrap gap-2">
        <Chip active={value === null} onClick={() => onChange(null)}>
          {all}
        </Chip>
        {options.map((option) => (
          <Chip key={option.value} active={value === option.value} onClick={() => onChange(option.value)}>
            {option.label}
          </Chip>
        ))}
      </div>
    </div>
  )
}

function ReplyCard({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }

  return (
    <article className={`${cardClass} flex flex-col gap-3`}>
      <p className="whitespace-pre-wrap">{text}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primaryButtonClass} onClick={copy}>
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
        <span className="text-xs text-slate-600">{text.length} caracteres</span>
      </div>
    </article>
  )
}

export function ReplyPage() {
  const { settings, save } = useReplySettings()
  const [draft, setDraft] = useState<ReplySettings | null>(null)
  const [stars, setStars] = useState<number | null>(5)
  const [media, setMedia] = useState<Media | null>(null)
  const [topic, setTopic] = useState<Topic | null>(null)

  const shown = draft ?? settings ?? { store: '', emoji: '' }
  const replies = filterReplies({ stars, media, topic })

  function commit(next: ReplySettings) {
    const clean = cleanSettings(next)
    setDraft(clean)
    void save(clean)
  }

  return (
    <section className="flex max-w-3xl flex-col gap-5">
      <PageHeader title="Respostas às avaliações">
        Escolha como foi a avaliação, copie a resposta e cole na Shopee. Nenhum dado de comprador é usado aqui.
      </PageHeader>

      <div className={`${cardClass} flex flex-col gap-4`}>
        <h2 className={sectionTitleClass}>Sua loja</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="resposta-loja" className={labelClass}>
              Nome da loja (opcional)
            </label>
            <input
              id="resposta-loja"
              className={inputClass}
              maxLength={40}
              value={shown.store}
              onChange={(event) => setDraft({ ...shown, store: event.target.value })}
              onBlur={() => commit(shown)}
            />
          </div>
          <div>
            <label htmlFor="resposta-emoji" className={labelClass}>
              Emoji (opcional)
            </label>
            <input
              id="resposta-emoji"
              className={inputClass}
              value={shown.emoji}
              onChange={(event) => setDraft({ ...shown, emoji: event.target.value })}
              onBlur={() => commit(shown)}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Emojis sugeridos">
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={`Usar ${emoji}`}
              aria-pressed={shown.emoji === emoji}
              className={`rounded-lg border px-2.5 py-1 text-lg ${focusClass} ${
                shown.emoji === emoji ? 'border-brand-600 bg-slate-100' : 'border-slate-200 bg-surface hover:bg-slate-50'
              }`}
              onClick={() => commit({ ...shown, emoji })}
            >
              {emoji}
            </button>
          ))}
          <button type="button" className={secondaryButtonClass} onClick={() => commit({ ...shown, emoji: '' })}>
            Sem emoji
          </button>
        </div>
        <p className="text-sm text-slate-600">
          O emoji só aparece nas respostas para notas 4 e 5. Em reclamações a resposta fica sem ele.
        </p>
      </div>

      <div className={`${cardClass} flex flex-col gap-4`}>
        <h2 className={sectionTitleClass}>Como foi a avaliação?</h2>
        <Group
          label="Nota"
          options={STAR_OPTIONS.map((value) => ({ value, label: `${value} ${value === 1 ? 'estrela' : 'estrelas'}` }))}
          value={stars}
          onChange={setStars}
          all="Todas"
        />
        <Group label="O que o comprador mandou" options={MEDIA_OPTIONS} value={media} onChange={setMedia} all="Qualquer" />
        <Group label="Assunto" options={TOPIC_OPTIONS} value={topic} onChange={setTopic} all="Qualquer" />
      </div>

      <p role="status" className="text-sm text-slate-700">
        {replies.length === 0
          ? 'Não tenho resposta pronta para essa combinação. Tente tirar o filtro de assunto.'
          : `${replies.length} ${replies.length === 1 ? 'resposta' : 'respostas'}`}
      </p>

      {settings && replies.map((reply) => <ReplyCard key={reply.id} text={renderReply(reply.text, shown)} />)}
    </section>
  )
}
