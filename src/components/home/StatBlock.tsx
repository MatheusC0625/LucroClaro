import type { ReactNode } from 'react'
import { Icon, type IconName } from '../ui/Icon'

interface StatBlockProps {
  title: string
  icon: IconName
  children: ReactNode
}

export function StatBlock({ title, icon, children }: StatBlockProps) {
  return (
    <section
      aria-label={title}
      className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-card transition duration-300 ease-out hover:border-slate-300 hover:shadow-xl motion-safe:hover:-translate-y-1"
    >
      <div className="flex min-h-12 items-center gap-2 border-b border-slate-200 px-4">
        <Icon name={icon} className="h-4 w-4 text-slate-600" />
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">{children}</div>
    </section>
  )
}
