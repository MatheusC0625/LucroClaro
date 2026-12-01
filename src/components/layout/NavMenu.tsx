import { Link, useLocation } from 'react-router-dom'
import { navItems, shortcuts, type NavItem } from '../../app/navigation'
import { Icon } from '../ui/Icon'
import { focusClass } from '../ui/styles'

const paths = [...navItems, ...shortcuts].map((item) => item.path)

export function NavMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname, search } = useLocation()
  const full = `${pathname}${search}`
  const current = paths.includes(full) ? full : pathname

  const renderList = (items: NavItem[]) => (
    <ul className="flex flex-col gap-1">
      {items.map((item) => (
        <li key={item.path}>
          <Link
            to={item.path}
            onClick={onNavigate}
            aria-current={item.path === current ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${focusClass} ${
              item.path === current
                ? 'bg-slate-100 font-medium text-brand-700'
                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Icon name={item.icon} />
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <nav aria-label="Principal" className="flex flex-col gap-4">
      {renderList(navItems)}
      <div className="border-t border-slate-200 pt-4">
        <p className="px-3 pb-2 text-xs font-semibold text-slate-600">Ajuda e configurações</p>
        {renderList(shortcuts)}
      </div>
    </nav>
  )
}
