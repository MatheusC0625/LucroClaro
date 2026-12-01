export function StoreBadge({ isDemo }: { isDemo: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-600 text-sm font-bold text-white"
      >
        LC
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block font-semibold">Lucro Claro</span>
        <span className="block text-xs text-slate-600">{isDemo ? 'Demonstração' : 'Minha loja'}</span>
      </span>
    </div>
  )
}
