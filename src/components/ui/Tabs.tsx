import type { KeyboardEvent, ReactNode } from 'react'

export interface TabItem {
  id: string
  label: string
  content: ReactNode
}

interface TabsProps {
  tabs: TabItem[]
  label: string
  activeId: string
  onChange: (id: string) => void
}

export function Tabs({ tabs, label, activeId, onChange }: TabsProps) {
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === activeId),
  )

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    event.preventDefault()
    const next = tabs[(activeIndex + step + tabs.length) % tabs.length]
    onChange(next.id)
    document.getElementById(`aba-${next.id}`)?.focus()
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        className="inline-flex max-w-full gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
      >
        {tabs.map((tab) => {
          const selected = tab.id === tabs[activeIndex].id
          return (
            <button
              key={tab.id}
              id={`aba-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`painel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={handleKeyDown}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-600 ${
                selected ? 'bg-surface text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      <div
        role="tabpanel"
        id={`painel-${tabs[activeIndex].id}`}
        aria-labelledby={`aba-${tabs[activeIndex].id}`}
        className="pt-5"
      >
        {tabs[activeIndex].content}
      </div>
    </div>
  )
}
