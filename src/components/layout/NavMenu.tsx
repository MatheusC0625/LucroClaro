import { Link, NavLink } from 'react-router-dom'
import { navItems, shortcuts } from '../../app/navigation'
import { Icon } from '../ui/Icon'
import { focusClass } from '../ui/styles'

const itemClass = `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${focusClass}`
const idleClass = 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'

export function NavMenu({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Principal" className="flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            onClick={onNavigate}
            className={({ isActive }) =>
              `${itemClass} ${isActive ? 'bg-slate-100 text-brand-700' : idleClass}`
            }
          >
            <Icon name={item.icon} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <nav aria-label="Atalhos" className="flex flex-col gap-1">
        <p className="px-3 pb-1 text-xs font-medium text-slate-600">Atalhos</p>
        {shortcuts.map((item) => (
          <Link key={item.path} to={item.path} onClick={onNavigate} className={`${itemClass} ${idleClass}`}>
            <Icon name="link" />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
