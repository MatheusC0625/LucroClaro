import { useState } from 'react'
import { FileDropzone } from '../components/import/FileDropzone'
import { FichaCard } from '../components/invoice/FichaCard'
import { PageHeader } from '../components/ui/PageHeader'
import { secondaryButtonClass } from '../components/ui/styles'
import { readSpreadsheetFile } from '../services/import/readSpreadsheet'
import { buildFicha, type FichaOrder } from '../services/invoice/ficha'

const DONE_KEY = 'lucro-claro-notas-emitidas'
const MAX_FILE_BYTES = 20 * 1024 * 1024

function readDone(): string[] {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

export function InvoicePage() {
  const [orders, setOrders] = useState<FichaOrder[] | null>(null)
  const [done, setDone] = useState<string[]>(readDone)
  const [hideDone, setHideDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleFile(file: File) {
    setOrders(null)
    setError(null)
    if (file.size > MAX_FILE_BYTES) {
      setError('O arquivo é grande demais. Exporte um período menor na Central do Vendedor.')
      return
    }
    try {
      const sheet = await readSpreadsheetFile(file)
      setOrders(buildFicha(sheet.headers, sheet.rows))
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Não consegui ler este arquivo.')
    }
  }

  function toggle(id: string, checked: boolean) {
    const next = checked ? [...done, id] : done.filter((other) => other !== id)
    setDone(next)
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(next))
    } catch {
      return
    }
  }

  const finished = orders?.filter((order) => done.includes(order.id)).length ?? 0

  return (
    <section className="flex max-w-3xl flex-col gap-5">
      <PageHeader title="Ficha para notas">
        Solte o relatório de Pedidos (A Enviar) e copie os dados de cada pedido para emitir a nota no emissor que você usa.
      </PageHeader>

      <p className="text-sm text-slate-700">
        Esta tela mostra dados dos compradores. Eles ficam só enquanto a página está aberta: não são guardados, não
        entram no backup e não saem do seu computador.
      </p>

      <FileDropzone onFile={handleFile} />

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-900">
          {error}
        </p>
      )}

      {orders && (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <p role="status" className="font-semibold">
              {finished} de {orders.length} {orders.length === 1 ? 'emitida' : 'emitidas'}
            </p>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4 accent-brand-600"
                checked={hideDone}
                onChange={(event) => setHideDone(event.target.checked)}
              />
              Esconder as emitidas
            </label>
            <button type="button" className={secondaryButtonClass} onClick={() => setOrders(null)}>
              Limpar a tela
            </button>
          </div>

          {orders.map((order, index) =>
            hideDone && done.includes(order.id) ? null : (
              <FichaCard
                key={order.id}
                order={order}
                position={index + 1}
                done={done.includes(order.id)}
                onToggle={(checked) => toggle(order.id, checked)}
              />
            ),
          )}
        </>
      )}
    </section>
  )
}
