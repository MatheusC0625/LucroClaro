import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useDataMode } from '../../hooks/useDataMode'
import { Icon } from '../ui/Icon'
import { focusClass } from '../ui/styles'
import { DataModeBar } from './DataModeBar'
import { NavMenu } from './NavMenu'
import { StoreBadge } from './StoreBadge'
import { ThemeToggle } from './ThemeToggle'

export function Layout() {
  const { ready, storageError, isDemo } = useDataMode()
  const { key } = useLocation()
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null)
  const menuOpen = menuOpenAt === key

  return (
    <div className="min-h-screen md:flex">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-30 focus:rounded focus:bg-white focus:px-3 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-slate-200 bg-white p-3 md:flex">
        <div className="rounded-lg border border-slate-200 p-2">
          <StoreBadge isDemo={isDemo} />
        </div>
        <NavMenu />
        <div className="mt-auto flex items-center gap-2 border-t border-slate-200 pt-3">
          <Icon name="lock" className="h-4 w-4 text-slate-600" />
          <p className="mr-auto text-xs text-slate-600">Seus dados ficam só neste computador.</p>
          <ThemeToggle />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white md:hidden">
          <div className="flex items-center gap-1 px-4 py-2">
            <div className="mr-auto">
              <StoreBadge isDemo={isDemo} />
            </div>
            <ThemeToggle />
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              onClick={() => setMenuOpenAt(menuOpen ? null : key)}
              className={`flex h-9 w-9 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 ${focusClass}`}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} className="h-5 w-5" />
            </button>
          </div>
          {menuOpen && (
            <div className="max-h-[calc(100vh-3.5rem)] overflow-y-auto border-t border-slate-200 p-3">
              <NavMenu onNavigate={() => setMenuOpenAt(null)} />
            </div>
          )}
        </header>

        <DataModeBar />
        <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">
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
