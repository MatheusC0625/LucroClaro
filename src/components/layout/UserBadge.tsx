import { useAccount } from '../../hooks/useAccount'
import { useUserName } from '../../hooks/useUserName'

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

export function UserBadge({ compact }: { compact: boolean }) {
  const [name] = useUserName()
  const { email } = useAccount()

  return (
    <div className={`flex items-center gap-3 px-1 ${compact ? 'justify-center' : ''}`}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold"
      >
        {initials(name) || 'EU'}
      </span>
      <span className={compact ? 'sr-only' : 'min-w-0 leading-tight'}>
        <span className="block truncate text-sm font-semibold">{name || 'Sua loja'}</span>
        <span className="block text-xs text-slate-600">{email ? 'Conta conectada' : 'Dados só neste computador'}</span>
      </span>
    </div>
  )
}
