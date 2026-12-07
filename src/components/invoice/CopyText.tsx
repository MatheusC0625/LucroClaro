import { useEffect, useState } from 'react'
import { focusClass } from '../ui/styles'

interface CopyTextProps {
  label: string
  value: string | undefined
  shown?: string
  className?: string
}

export function CopyText({ label, value, shown, className = '' }: CopyTextProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1200)
    return () => clearTimeout(timer)
  }, [copied])

  if (!value) return null

  async function copy() {
    await navigator.clipboard.writeText(value as string)
    setCopied(true)
  }

  return (
    <button
      type="button"
      title={`Copiar ${label}`}
      aria-label={`Copiar ${label}: ${shown ?? value}`}
      onClick={copy}
      className={`relative max-w-full cursor-copy break-words rounded -mx-0.5 px-0.5 text-left hover:bg-slate-100 ${focusClass} ${className}`}
    >
      {shown ?? value}
      {copied && (
        <span
          role="status"
          className="absolute -top-6 left-0 whitespace-nowrap rounded bg-action px-1.5 py-0.5 text-xs font-medium text-action-text"
        >
          Copiado
        </span>
      )}
    </button>
  )
}
