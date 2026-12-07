import { Link } from 'react-router-dom'
import { formatPercent } from '../../services/format/percent'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { Icon, type IconName } from '../ui/Icon'
import { focusClass } from '../ui/styles'

const shortcuts: { path: string; label: string; icon: IconName }[] = [
  { path: '/importar', label: 'Importar', icon: 'upload' },
  { path: '/notas', label: 'Notas', icon: 'receipt' },
  { path: '/lucro-por-produto', label: 'Por produto', icon: 'list' },
  { path: '/mei', label: 'MEI', icon: 'shield' },
]

const toneClass = { good: 'text-green-800', bad: 'text-red-800', neutral: 'text-slate-600' }

export interface SummaryNote {
  text: string
  tone: keyof typeof toneClass
}

interface MobileSummaryProps {
  title: string
  cents: number
  loss: boolean
  note: SummaryNote | null
  margin: number | null
  revenue: number
  discounts: number
}

export function MobileSummary({ title, cents, loss, note, margin, revenue, discounts }: MobileSummaryProps) {
  const share = margin === null ? 0 : Math.min(1, Math.max(0, margin))

  return (
    <div className="flex flex-col gap-3 md:hidden">
      <section aria-label={title} className="rounded-3xl border border-slate-200 bg-card p-5 shadow-lg">
        <p className="text-sm text-slate-600">{title}</p>
        <p className={`mt-1 text-4xl font-bold tracking-tight ${loss ? 'text-red-700' : ''}`}>
          <AnimatedMoney cents={cents} />
        </p>
        {margin !== null && (
          <>
            <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-meter" style={{ width: `${share * 100}%` }} />
            </div>
            {!loss && <p className="mt-1 text-xs text-slate-600">{formatPercent(margin)} das vendas virou lucro</p>}
          </>
        )}
        {note && <p className={`mt-2 text-sm ${toneClass[note.tone]}`}>{note.text}</p>}
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-3">
          <div className="min-w-0">
            <dt className="text-xs text-slate-600">Vendas</dt>
            <dd className="text-lg font-semibold">
              <AnimatedMoney cents={revenue} />
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-600">Descontos</dt>
            <dd className="text-lg font-semibold">
              <AnimatedMoney cents={discounts} />
            </dd>
          </div>
        </dl>
      </section>

      <nav aria-label="Ações rápidas" className="grid grid-cols-4 rounded-3xl border border-slate-200 bg-card p-2">
        {shortcuts.map((shortcut) => (
          <Link
            key={shortcut.path}
            to={shortcut.path}
            className={`flex flex-col items-center gap-1.5 rounded-2xl py-2 text-center text-xs font-medium text-slate-700 ${focusClass}`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-surface">
              <Icon name={shortcut.icon} className="h-5 w-5" />
            </span>
            {shortcut.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
