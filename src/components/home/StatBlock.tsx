import type { ReactNode } from 'react'
import { ProgressBar } from '../ui/ProgressBar'

interface StatBlockProps {
  title: string
  badge?: ReactNode
  value: ReactNode
  caption: string
  footnote: ReactNode
  children: ReactNode
}

export function StatBlock({ title, badge, value, caption, footnote, children }: StatBlockProps) {
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-4">
      <div>
        <div className="flex min-h-6 items-center gap-2">
          <h2 className="text-sm font-semibold">{title}</h2>
          {badge}
        </div>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-2xl font-semibold">{value}</span>
          <span className="text-sm text-slate-600">{caption}</span>
        </p>
      </div>
      {children}
      <p className="mt-auto text-sm text-slate-600">{footnote}</p>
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
