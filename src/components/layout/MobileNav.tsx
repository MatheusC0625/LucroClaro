import { Link, useLocation } from 'react-router-dom'
import { Icon, type IconName } from '../ui/Icon'
import { focusClass } from '../ui/styles'
import { NavMenu } from './NavMenu'

const items: { path: string; label: string; icon: IconName }[] = [
  { path: '/', label: 'Início', icon: 'home' },
  { path: '/notas', label: 'Notas', icon: 'receipt' },
  { path: '/comparar', label: 'Comparar', icon: 'compare' },
  { path: '/produtos', label: 'Produtos', icon: 'box' },
]

const itemClass = `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-medium ${focusClass}`
const activeClass = 'bg-action text-action-text'
const idleClass = 'text-slate-600'

interface MobileNavProps {
  menuOpen: boolean
  onToggleMenu: () => void
  onCloseMenu: () => void
}

export function MobileNav({ menuOpen, onToggleMenu, onCloseMenu }: MobileNavProps) {
  const { pathname } = useLocation()

  return (
    <div className="md:hidden">
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Fechar menu"
            tabIndex={-1}
            onClick={onCloseMenu}
            className="fixed inset-0 z-30 bg-black/40"
          />
          <div className="fixed inset-x-3 bottom-24 z-40 max-h-[65vh] overflow-y-auto rounded-3xl border border-slate-200 bg-card p-3 shadow-2xl">
            <NavMenu onNavigate={onCloseMenu} />
          </div>
        </>
      )}

      <nav
        aria-label="Atalhos"
        className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex gap-1 rounded-full border border-slate-200 bg-card p-1.5 shadow-xl"
      >
        {items.map((item) => {
          const active = !menuOpen && pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onCloseMenu}
              aria-current={active ? 'page' : undefined}
              className={`${itemClass} ${active ? activeClass : idleClass}`}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={onToggleMenu}
          className={`${itemClass} ${menuOpen ? activeClass : idleClass}`}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} className="h-5 w-5" />
          Menu
        </button>
      </nav>
    </div>
  )
}
