import type { ReactNode } from 'react'
import { leadClass, pageTitleClass } from './styles'

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header>
      <h1 className={pageTitleClass}>{title}</h1>
      {children && <p className={`mt-2 ${leadClass}`}>{children}</p>}
    </header>
  )
}
