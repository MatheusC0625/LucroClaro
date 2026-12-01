import { useState, type FormEvent } from 'react'
import { describeGreeting } from '../../services/format/greeting'
import { Icon } from '../ui/Icon'
import {
  focusClass,
  inputClass,
  labelClass,
  linkClass,
  pageTitleClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../ui/styles'

const STORAGE_KEY = 'lucro-claro-name'

function readName(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

function storeName(name: string) {
  try {
    if (name === '') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, name)
  } catch {
    return
  }
}

export function Greeting() {
  const [name, setName] = useState(readName)
  const [draft, setDraft] = useState<string | null>(null)
  const [now] = useState(() => new Date())
  const { dayPart, text } = describeGreeting(now, name)
  const isDark = dayPart === 'night' || dayPart === 'dawn'

  function save(event: FormEvent) {
    event.preventDefault()
    const next = (draft ?? '').trim()
    storeName(next)
    setName(next)
    setDraft(null)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Icon name={isDark ? 'moon' : 'sun'} className="h-7 w-7 text-brand-700" />
        <h1 className={`min-w-0 break-words ${pageTitleClass}`}>{text}</h1>
        {draft === null &&
          (name === '' ? (
            <button type="button" className={`text-sm ${linkClass} ${focusClass}`} onClick={() => setDraft('')}>
              Como podemos te chamar?
            </button>
          ) : (
            <button
              type="button"
              aria-label="Mudar o nome"
              title="Mudar o nome"
              onClick={() => setDraft(name)}
              className={`flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 ${focusClass}`}
            >
              <Icon name="pencil" />
            </button>
          ))}
      </div>

      {draft !== null && (
        <form onSubmit={save} className="mt-3 flex flex-wrap items-end gap-2">
          <div className="w-full sm:w-64">
            <label htmlFor="seu-nome" className={labelClass}>
              Seu nome
            </label>
            <input
              id="seu-nome"
              className={inputClass}
              value={draft}
              maxLength={30}
              autoFocus
              autoComplete="given-name"
              onChange={(event) => setDraft(event.target.value)}
            />
          </div>
          <button type="submit" className={primaryButtonClass}>
            Salvar
          </button>
          <button type="button" className={secondaryButtonClass} onClick={() => setDraft(null)}>
            Cancelar
          </button>
        </form>
      )}
    </div>
  )
}
