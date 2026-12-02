import { useLocation } from 'react-router-dom'
import type { View } from '../../app/viewContext'
import { useView } from '../../hooks/useView'
import { focusClass } from '../ui/styles'

const options: { id: View; label: string }[] = [
  { id: 'day', label: 'Dia' },
  { id: 'month', label: 'Mês' },
]

const PAGES = ['/', '/comparar', '/lucro-por-produto']

export function ViewSwitch() {
  const { pathname } = useLocation()
  const { view, setView } = useView()

  if (!PAGES.includes(pathname)) return null

  return (
    <div role="group" aria-label="Ver por" className="mr-1 inline-flex gap-1 rounded-lg bg-slate-100 p-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={view === option.id}
          onClick={() => setView(option.id)}
          className={`rounded-md px-3 py-1 text-sm font-medium ${focusClass} ${
            view === option.id ? 'bg-surface text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
