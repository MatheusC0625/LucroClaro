import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useDataMode } from '../../hooks/useDataMode'
import { Icon } from '../ui/Icon'
import { focusClass, primaryButtonClass } from '../ui/styles'
import { DataModeBar } from './DataModeBar'
import { NavMenu } from './NavMenu'
import { ThemeToggle } from './ThemeToggle'

export function Layout() {
  const { ready, storageError, isDemo } = useDataMode()
  const { key } = useLocation()
  const [menuOpenAt, setMenuOpenAt] = useState<string | null>(null)
  const menuOpen = menuOpenAt === key

  return (
    <div className="min-h-screen">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-40 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-surface">
        <div className="flex h-14 items-center gap-2 px-4 md:px-6">
          <Link to="/" className={`mr-auto flex min-w-0 items-center gap-2 rounded-md ${focusClass}`}>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-600 text-sm font-bold text-on-brand"
            >
              LC
            </span>
            <span className="truncate text-base font-semibold">Lucro Claro</span>
            <span className="hidden rounded-full border border-slate-200 px-2 py-0.5 text-xs text-slate-600 sm:inline">
              {isDemo ? 'Demonstração' : 'Minha loja'}
            </span>
          </Link>
          <ThemeToggle />
          <Link to="/importar" className={`${primaryButtonClass} whitespace-nowrap !rounded-full`}>
            Importar<span className="hidden sm:inline"> relatório</span>
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMenuOpenAt(menuOpen ? null : key)}
            className={`flex h-9 w-9 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 md:hidden ${focusClass}`}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
        {menuOpen && (
          <div className="max-h-[calc(100vh-3.5rem)] overflow-y-auto border-t border-slate-200 p-3 md:hidden">
            <NavMenu onNavigate={() => setMenuOpenAt(null)} />
          </div>
        )}
      </header>

      <div className="md:flex">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-slate-200 bg-sidebar px-3 py-6 md:flex">
          <NavMenu />
          <p className="mt-auto flex items-center gap-2 border-t border-slate-200 px-3 pt-4 text-xs text-slate-600">
            <Icon name="lock" />
            Seus dados ficam só neste computador.
          </p>
        </aside>

        <div className="min-w-0 flex-1">
          <DataModeBar />
          <main id="conteudo" className="mx-auto w-full max-w-5xl p-4 md:px-10 md:py-10">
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
    </div>
  )
}
