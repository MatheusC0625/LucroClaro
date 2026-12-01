import { useDataMode } from '../../hooks/useDataMode'

export function DataModeBar() {
  const { isDemo, setMode } = useDataMode()

  if (!isDemo) return null

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-100 px-4 py-2 text-sm text-amber-900">
      <span>Você está vendo dados de exemplo de uma loja fictícia.</span>
      <button
        type="button"
        className="font-semibold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        onClick={() => setMode('real')}
      >
        Usar meus dados
      </button>
    </div>
  )
}
