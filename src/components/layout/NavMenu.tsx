import { Link, useLocation } from 'react-router-dom'
import { navGroups } from '../../app/navigation'
import { focusClass } from '../ui/styles'

const paths = navGroups.flatMap((group) => group.items.map((item) => item.path))

export function NavMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname, search } = useLocation()
  const full = `${pathname}${search}`
  const current = paths.includes(full) ? full : pathname

  return (
    <nav aria-label="Principal" className="flex flex-col gap-7">
      {navGroups.map((group) => (
        <div key={group.title}>
          <p className="px-3 pb-2 text-xs font-medium text-slate-600">{group.title}</p>
          <ul className="flex flex-col">
            {group.items.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  onClick={onNavigate}
                  aria-current={item.path === current ? 'page' : undefined}
                  className={`block rounded-md px-3 py-1.5 text-sm ${focusClass} ${
                    item.path === current
                      ? 'font-medium text-brand-700'
                      : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
