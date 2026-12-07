import type { ReactNode } from 'react'
import { Icon, type IconName } from '../ui/Icon'

interface StatBlockProps {
  title: string
  icon: IconName
  children: ReactNode
  className?: string
}

export function StatBlock({ title, icon, children, className = 'flex' }: StatBlockProps) {
  return (
    <section
      aria-label={title}
      className={`${className} min-w-0 flex-col gap-2 rounded-xl border border-slate-200 bg-card p-5 transition duration-300 ease-out hover:border-slate-300 hover:shadow-xl motion-safe:hover:-translate-y-1`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{title}</h2>
        <Icon name={icon} className="h-4 w-4 text-slate-600" />
      </div>
      {children}
    </section>
  )
}
