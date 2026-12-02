import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ViewProvider } from '../../app/ViewProvider'
import { useDataMode } from '../../hooks/useDataMode'
import { Icon } from '../ui/Icon'
import { focusClass } from '../ui/styles'
import { DataModeBar } from './DataModeBar'
import { NavMenu } from './NavMenu'
import { ThemeToggle } from './ThemeToggle'
import { ViewSwitch } from './ViewSwitch'
import { UserBadge } from './UserBadge'

const MENU_KEY = 'lucro-claro-menu'

const iconButtonClass = `h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 ${focusClass}`

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(MENU_KEY) === 'collapsed'
  } catch {
    return false
  }
}

function Brand({ isDemo, compact = false }: { isDemo: boolean; compact?: boolean }) {
  return (
    <Link to="/" className={`flex min-w-0 items-center gap-3 rounded-md p-1 ${focusClass}`}>
      <img src="/logo.png" alt="" width="36" height="36" className="h-9 w-9 shrink-0" />
      <span className={compact ? 'sr-only' : 'min-w-0 leading-tight'}>
        <span className="block truncate text-sm font-semibold">Lucro Claro</span>
        <span className="block text-xs text-slate-600">{isDemo ? 'Demonstração' : 'Minha loja'}</span>
      </span>
    </Link>
  )
}

function Shell() {
  const { ready, storageError, isDemo } = useDataMode()
  const { key } = useLocation()
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null)
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const menuOpen = menuOpenAt === key
  const collapseLabel = collapsed ? 'Expandir menu' : 'Recolher menu'

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    try {
      localStorage.setItem(MENU_KEY, next ? 'collapsed' : 'open')
    } catch {
      return
    }
  }

  return (
    <div className="min-h-screen md:flex">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-40 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col gap-6 overflow-y-auto bg-sidebar p-3 md:flex ${
          collapsed ? 'w-17' : 'w-64'
        }`}
      >
        <Brand isDemo={isDemo} compact={collapsed} />
        <NavMenu compact={collapsed} />
        <div className="mt-auto">
          <UserBadge compact={collapsed} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 bg-surface">
          <div className="flex h-16 items-center gap-3 px-4 md:px-6">
            <button
              type="button"
              aria-label={collapseLabel}
              title={collapseLabel}
              onClick={toggleCollapsed}
              className={`hidden md:flex ${iconButtonClass}`}
            >
              <Icon name="panel" />
            </button>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              onClick={() => setMenuOpenAt(menuOpen ? null : key)}
              className={`flex md:hidden ${iconButtonClass}`}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>
            <div className="mr-auto md:hidden">
              <Brand isDemo={isDemo} />
            </div>
            <div className="flex items-center gap-1 md:ml-auto">
              <ViewSwitch />
              <ThemeToggle />
              <Link
                to="/configuracoes"
                aria-label="Configurações"
                title="Configurações"
                className={`flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 ${focusClass}`}
              >
                <Icon name="sliders" className="h-5 w-5" />
              </Link>
            </div>
          </div>
          {menuOpen && (
            <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-y border-slate-200 p-3 md:hidden">
              <NavMenu onNavigate={() => setMenuOpenAt(null)} />
            </div>
          )}
        </header>

        <DataModeBar />
        <main id="conteudo" className="mx-auto w-full max-w-7xl p-4 md:px-6">
          {storageError ? (
            <p role="alert" className="max-w-prose text-red-800">
              Seu navegador não permitiu guardar dados neste site. Saia da aba
              anônima ou libere o armazenamento do site e recarregue a página.
            </p>
          ) : ready ? (
            <Outlet />
          ) : (
            <p role="status" className="text-slate-600">
              Carregando seus dados...
            </p>
          )}
        </main>
      </div>
    </div>
  )
}

export function Layout() {
  return (
    <ViewProvider>
      <Shell />
    </ViewProvider>
  )
}
