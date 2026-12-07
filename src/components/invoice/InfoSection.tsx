import type { ReactNode } from 'react'
import { Icon, type IconName } from '../ui/Icon'

export function InfoSection({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3">
      <Icon name={icon} className="mt-0.5 h-5 w-5 text-[#ee4d2d]" />
      <h3 className="font-semibold">{title}</h3>
      <div className="col-start-2 mt-1 text-sm text-slate-700">{children}</div>
    </section>
  )
}
