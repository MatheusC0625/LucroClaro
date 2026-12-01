import type { ReactNode } from 'react'
import { leadClass, pageTitleClass } from './styles'

interface PageHeaderProps {
  eyebrow: string
  title: string
  children?: ReactNode
}

export function PageHeader({ eyebrow, title, children }: PageHeaderProps) {
  return (
    <header>
      <p className="text-sm text-slate-600">{eyebrow}</p>
      <h1 className={`mt-1 ${pageTitleClass}`}>{title}</h1>
      {children && <p className={`mt-4 ${leadClass}`}>{children}</p>}
    </header>
  )
}
