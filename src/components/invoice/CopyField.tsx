import { useEffect, useState } from 'react'
import { focusClass } from '../ui/styles'

export function CopyField({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1200)
    return () => clearTimeout(timer)
  }, [copied])

  if (!value) return null

  async function copy() {
    await navigator.clipboard.writeText(value)
    setCopied(true)
  }

  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 border-b border-slate-200 py-1.5 sm:grid-cols-[9rem_1fr_auto]">
      <dt className="col-span-2 text-sm text-slate-600 sm:col-span-1">{label}</dt>
      <dd className="min-w-0 break-words font-medium">{value}</dd>
      <button
        type="button"
        aria-label={`Copiar ${label}`}
        onClick={copy}
        className={`rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 ${focusClass} ${
          copied ? 'text-green-800' : 'text-slate-700'
        }`}
      >
        {copied ? 'Copiado' : 'Copiar'}
      </button>
    </div>
  )
}
