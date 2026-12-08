import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileDropzone } from '../components/import/FileDropzone'
import { downloadAllXml } from '../components/invoice/downloadXml'
import { FichaCard } from '../components/invoice/FichaCard'
import { resizeImage } from '../components/invoice/resizeImage'
import { SavedInvoices } from '../components/invoice/SavedInvoices'
import type { XmlFile } from '../components/invoice/XmlBox'
import { Modal } from '../components/ui/Modal'
import { PageHeader } from '../components/ui/PageHeader'
import { dangerButtonClass, linkClass, primaryButtonClass, secondaryButtonClass } from '../components/ui/styles'
import { Tabs } from '../components/ui/Tabs'
import { dayStore, type DayList } from '../db/dayList'
import { invoiceStore } from '../db/invoices'
import { useAccount } from '../hooks/useAccount'
import { cloudEnabled } from '../services/cloud/instance'
import { readSpreadsheetFile } from '../services/import/readSpreadsheet'
import { buildFicha, type FichaItem, type FichaOrder } from '../services/invoice/ficha'
import { invoiceFileName } from '../services/invoice/fileName'
import { colorOf, variationOf } from '../services/invoice/photos'
import type { InvoiceRecord } from '../types/invoice'

const DONE_KEY = 'lucro-claro-notas-emitidas'
const MAX_FILE_BYTES = 20 * 1024 * 1024

function readOldDone(): string[] {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

const loadedAt = (savedAt: number) =>
  new Date(savedAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

export function InvoicePage() {
  const account = useAccount()
  const signedIn = account.email !== null
  const [loose, setLoose] = useState<FichaOrder[] | null>(null)
  const [saved, setSaved] = useState<DayList | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [clearing, setClearing] = useState(false)
  const orders = loose ?? saved?.orders ?? null
  const [hideDone, setHideDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState('emitir')
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([])
  const [photos, setPhotos] = useState<Record<string, string>>({})
  const [removing, setRemoving] = useState<string[] | null>(null)

  useEffect(() => {
    const failed = () => setError('Seu navegador não permitiu abrir as notas guardadas.')
    const notes = liveQuery(() => invoiceStore.list()).subscribe({ next: setInvoices, error: failed })
    const pictures = liveQuery(() => invoiceStore.photos()).subscribe({ next: setPhotos, error: failed })
    const list = liveQuery(() => dayStore.list()).subscribe({ next: setSaved, error: failed })
    const marks = liveQuery(() => dayStore.done()).subscribe({ next: setDone, error: failed })
    const old = readOldDone()
    if (old.length > 0) dayStore.importDone(old).then(() => localStorage.removeItem(DONE_KEY), failed)
    return () => {
      list.unsubscribe()
      marks.unsubscribe()
      notes.unsubscribe()
      pictures.unsubscribe()
    }
  }, [])

  async function handleFile(file: File) {
    setLoose(null)
    setError(null)
    if (file.size > MAX_FILE_BYTES) {
      setError('O arquivo é grande demais. Exporte um período menor na Central do Vendedor.')
      return
    }
    try {
      const sheet = await readSpreadsheetFile(file)
      const ficha = buildFicha(sheet.headers, sheet.rows)
      if (signedIn) await dayStore.saveList(ficha)
      else setLoose(ficha)
      await invoiceStore.rememberColors(ficha.flatMap((order) => order.items))
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Não consegui ler este arquivo.')
    }
  }

  function toggle(id: string, checked: boolean) {
    dayStore.setDone(id, checked).catch(() => setError('Não consegui guardar a marcação neste navegador.'))
  }

  async function confirmClear() {
    await dayStore.clearList()
    setClearing(false)
  }

  async function saveXml(order: FichaOrder, file: XmlFile) {
    try {
      await invoiceStore.save({
        ...file.info,
        orderId: order.id,
        order,
        xml: file.xml,
        fileName: invoiceFileName(order.name, file.info.accessKey),
        savedAt: Date.now(),
      })
      toggle(order.id, true)
    } catch {
      setError('Não consegui guardar a nota neste navegador.')
    }
  }

  async function savePhoto(item: FichaItem, file: File) {
    try {
      const image = await resizeImage(file)
      await invoiceStore.setPhoto(item.name, colorOf(variationOf(item)), image)
    } catch {
      setError('Não consegui usar essa foto. Tente um arquivo JPG ou PNG.')
    }
  }

  async function confirmRemove() {
    if (!removing) return
    await invoiceStore.remove(removing)
    setRemoving(null)
  }

  function downloadRemoving() {
    const targets = invoices.filter((invoice) => removing?.includes(invoice.orderId))
    downloadAllXml(
      targets.map((invoice) => invoice.order),
      targets,
    )
  }

  const isDone = (id: string) => done.includes(id) || invoices.some((invoice) => invoice.orderId === id)
  const finished = orders?.filter((order) => isDone(order.id)).length ?? 0
  const attached = orders?.filter((order) => invoices.some((invoice) => invoice.orderId === order.id)).length ?? 0

  const issue = (
    <div className="flex flex-col gap-5">
      <FileDropzone onFile={handleFile} />

      {cloudEnabled && !signedIn && (
        <p className="text-sm text-slate-700">
          Para ver no celular a lista que você carrega no computador, entre em{' '}
          <Link to="/conta" className={linkClass}>
            Minha conta
          </Link>{' '}
          nos dois.
        </p>
      )}

      {!loose && (signedIn || saved) && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <p>
            {saved
              ? `Lista carregada em ${loadedAt(saved.savedAt)}.`
              : 'Carregue o relatório aqui ou em outro aparelho com a sua conta.'}
          </p>
          {signedIn && (
            <button type="button" className={secondaryButtonClass} onClick={() => void account.syncNow()}>
              {account.status === 'syncing' ? 'Atualizando...' : 'Atualizar'}
            </button>
          )}
        </div>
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
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={() => (loose ? setLoose(null) : setClearing(true))}
            >
              {loose ? 'Limpar a tela' : 'Apagar a lista'}
            </button>
            <button
              type="button"
              className={`${primaryButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
              disabled={attached === 0}
              onClick={() => downloadAllXml(orders, invoices)}
            >
              Baixar todas as notas ({attached} de {orders.length})
            </button>
          </div>

          {orders.map((order, index) =>
            hideDone && isDone(order.id) ? null : (
              <FichaCard
                key={order.id}
                order={order}
                position={index + 1}
                done={isDone(order.id)}
                onToggle={(checked) => toggle(order.id, checked)}
                photos={photos}
                onPhoto={savePhoto}
                invoice={invoices.find((invoice) => invoice.orderId === order.id)}
                usedKeys={invoices.filter((invoice) => invoice.orderId !== order.id).map((invoice) => invoice.accessKey)}
                onSaveXml={(file) => saveXml(order, file)}
                onRemoveXml={() => setRemoving([order.id])}
              />
            ),
          )}
        </>
      )}
    </div>
  )

  return (
    <section className="flex max-w-3xl flex-col gap-5">
      <PageHeader title="Ficha para notas">
        Solte o relatório de Pedidos (A Enviar), clique em um dado para copiar e guarde o XML de cada nota.
      </PageHeader>

      <p className="text-sm text-slate-700">
        Esta tela mostra dados dos compradores.{' '}
        {signedIn
          ? 'Você está na sua conta: a lista do relatório fica guardada nela e aparece nos seus aparelhos, até você carregar outro relatório ou apagar a lista.'
          : 'O relatório que você carrega sem entrar em uma conta só fica enquanto a página está aberta.'}{' '}
        Ao <strong>anexar o XML</strong>, o site guarda o pedido, o destinatário e a nota. Nada disso entra no backup:
        guarde também os arquivos XML originais em um lugar seguro.
      </p>

      {signedIn && account.error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-900">
          {account.error}
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-900">
          {error}
        </p>
      )}

      <Tabs
        label="Ficha para notas"
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'emitir', label: 'Emitir', content: issue },
          {
            id: 'guardadas',
            label: `Notas guardadas (${invoices.length})`,
            content: (
              <SavedInvoices invoices={invoices} photos={photos} onPhoto={savePhoto} onRemove={setRemoving} />
            ),
          },
        ]}
      />

      {clearing && (
        <Modal title="Apagar a lista do dia?" onClose={() => setClearing(false)}>
          <p className="text-sm">
            A lista sai deste aparelho e, se você estiver na sua conta, também dela e dos outros aparelhos. As notas
            guardadas continuam. Para ver a lista de novo, carregue o relatório.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => setClearing(false)}>
              Cancelar
            </button>
            <button type="button" className={dangerButtonClass} onClick={confirmClear}>
              Apagar a lista
            </button>
          </div>
        </Modal>
      )}

      {removing && (
        <Modal
          title={removing.length === 1 ? 'Apagar esta nota?' : `Apagar ${removing.length} notas?`}
          onClose={() => setRemoving(null)}
        >
          <p className="text-sm">
            {removing.length === 1
              ? `O XML e os dados do pedido ${removing[0]} serão apagados`
              : `Os XMLs e os dados de ${removing.length} pedidos serão apagados`}{' '}
            deste navegador{cloudEnabled && ' e, se você usa a conta, também dela e dos outros aparelhos'}. Não dá para
            desfazer, e a lei exige que você conserve os arquivos XML: baixe antes se não tiver cópia.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => setRemoving(null)}>
              Cancelar
            </button>
            <button type="button" className={secondaryButtonClass} onClick={downloadRemoving}>
              Baixar antes
            </button>
            <button type="button" className={dangerButtonClass} onClick={confirmRemove}>
              {removing.length === 1 ? 'Apagar a nota' : `Apagar ${removing.length} notas`}
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
