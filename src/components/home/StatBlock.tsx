import type { ReactNode } from 'react'
import { Icon, type IconName } from '../ui/Icon'
import { ProgressBar } from '../ui/ProgressBar'

interface StatBlockProps {
  title: string
  icon: IconName
  badge?: ReactNode
  value: ReactNode
  caption: string
  footnote: ReactNode
  children: ReactNode
}

export function StatBlock({ title, icon, badge, value, caption, footnote, children }: StatBlockProps) {
  return (
    <section
      aria-label={title}
      className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-card"
    >
      <div className="flex min-h-12 items-center gap-2 border-b border-slate-200 px-4">
        <Icon name={icon} className="h-4 w-4 text-slate-600" />
        <h3 className="mr-auto text-sm font-semibold">{title}</h3>
        {badge}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-2xl font-semibold">{value}</span>
          <span className="text-sm text-slate-600">{caption}</span>
        </p>
        {children}
        <p className="mt-auto text-sm text-slate-600">{footnote}</p>
      </div>
    </section>
  )
}

interface UsageBarProps {
  label: string
  value: string
  total: string
  ratio: number
  tone?: 'ok' | 'warning' | 'danger'
}

export function UsageBar({ label, value, total, ratio, tone }: UsageBarProps) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className="whitespace-nowrap">
          <span className="font-semibold">{value}</span>
          <span className="text-slate-600"> / {total}</span>
        </span>
      </div>
      <ProgressBar ratio={ratio} label={`${label}: ${value} de ${total}`} tone={tone} />
    </div>
  )
}
