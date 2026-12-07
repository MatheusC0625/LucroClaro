import { useState } from 'react'
import { formatCpf, type FichaItem } from '../../services/invoice/ficha'
import { invoiceFileName } from '../../services/invoice/fileName'
import { formatDate } from '../../services/format/date'
import type { InvoiceRecord } from '../../types/invoice'
import { cardClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from '../ui/styles'
import { downloadAllXml, downloadXml } from './downloadXml'
import { OrderInfo } from './OrderInfo'

interface SavedInvoicesProps {
  invoices: InvoiceRecord[]
  photos: Record<string, string>
  onPhoto: (item: FichaItem, file: File) => void
  onRemove: (orderId: string) => void
}

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function SavedInvoices({ invoices, photos, onPhoto, onRemove }: SavedInvoicesProps) {
  const [search, setSearch] = useState('')
  const wanted = plain(search.trim())
  const shown = invoices.filter((invoice) =>
    plain(`${invoice.number} ${invoice.orderId} ${invoice.order.name} ${invoice.order.cpf} ${formatCpf(invoice.order.cpf)} ${invoice.accessKey}`).includes(wanted),
  )

  function downloadShown() {
    const inShippingOrder = shown.map((invoice) => invoice.order).sort((a, b) => a.shipBy.localeCompare(b.shipBy))
    downloadAllXml(inShippingOrder, shown)
  }

  if (invoices.length === 0) {
    return (
      <p className="text-slate-700">
        Nenhuma nota guardada ainda. Na aba Emitir, abra o relatório e use “Anexar XML da nota” no pedido.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-full max-w-sm">
          <label htmlFor="buscar-nota" className={labelClass}>
            Buscar por nome, pedido, número da nota ou CPF
          </label>
          <input id="buscar-nota" className={inputClass} value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        {shown.length > 0 && (
          <button type="button" className={primaryButtonClass} onClick={downloadShown}>
            {wanted ? 'Baixar as encontradas' : 'Baixar todas as notas'} ({shown.length})
          </button>
        )}
      </div>

      {shown.length === 0 && <p className="text-slate-700">Nenhuma nota encontrada.</p>}

      {shown.map((invoice) => (
        <article key={invoice.orderId} className={`${cardClass} !p-6 flex flex-col gap-4`}>
          <div>
            <h2 className="font-semibold">
              Nota nº {invoice.number}, série {invoice.series}
            </h2>
            <p className="text-sm text-slate-600">
              {invoice.issuedOn && `Emitida em ${formatDate(invoice.issuedOn)} · `}Pedido {invoice.orderId}
              {invoice.total && ` · R$ ${invoice.total}`}
            </p>
            {!invoice.authorized && <p className="text-sm text-amber-800">Sem protocolo de autorização no arquivo.</p>}
          </div>

          <OrderInfo order={invoice.order} photos={photos} onPhoto={onPhoto} />

          <p className="break-all text-xs text-slate-600">
            Chave: {invoice.accessKey}
            {invoice.protocol && ` · Protocolo: ${invoice.protocol}`}
            <br />
            Arquivo: {invoiceFileName(invoice.order.name, invoice.accessKey)}
          </p>

          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => downloadXml(invoice)}>
              Baixar XML
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => onRemove(invoice.orderId)}>
              Apagar
            </button>
          </div>
        </article>
      ))}
    </div>
  )
}
