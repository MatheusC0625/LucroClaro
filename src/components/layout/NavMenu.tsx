import { Link, useLocation } from 'react-router-dom'
import { navGroups } from '../../app/navigation'
import { useView } from '../../hooks/useView'
import { Icon } from '../ui/Icon'
import { focusClass } from '../ui/styles'

const paths = navGroups.flatMap((group) => group.items.map((item) => item.path))

export function NavMenu({ compact = false, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  const { pathname, search } = useLocation()
  const { view } = useView()
  const full = `${pathname}${search}`
  const current = paths.includes(full) ? full : pathname

  return (
    <nav aria-label="Principal" className="flex flex-col gap-5">
      {navGroups.map((group) => (
        <div key={group.title}>
          <p className={compact ? 'sr-only' : 'px-3 pb-2 text-xs font-medium text-slate-600'}>{group.title}</p>
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={onNavigate}
                  title={compact ? item.label : undefined}
                  aria-current={item.path === current ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${focusClass} ${
                    compact ? 'justify-center' : ''
                  } ${
                    item.path === current
                      ? 'bg-slate-100 font-semibold text-slate-900'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon name={item.icon} />
                  <span className={compact ? 'sr-only' : ''}>
                    {item.path === '/comparar' && view === 'day' ? 'Comparar dias' : item.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
