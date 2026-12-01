import { focusClass } from '../ui/styles'

export function OnThisPage({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="Nesta página" className="sticky top-24 flex flex-col gap-1 text-sm">
      <p className="pb-1 text-xs font-medium text-slate-600">Nesta página</p>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={`rounded py-1 text-slate-600 hover:text-slate-900 ${focusClass}`}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
