import { useState, type ChangeEvent } from 'react'
import type { FichaOrder } from '../../services/invoice/ficha'
import { invoiceFileName } from '../../services/invoice/fileName'
import { checkInvoice, parseInvoiceXml } from '../../services/invoice/xml'
import { formatDate } from '../../services/format/date'
import type { InvoiceInfo, InvoiceRecord } from '../../types/invoice'
import { primaryButtonClass, secondaryButtonClass } from '../ui/styles'
import { downloadXml } from './downloadXml'

const MAX_XML_BYTES = 1024 * 1024

export interface XmlFile {
  info: InvoiceInfo
  xml: string
  fileName: string
}

interface XmlBoxProps {
  order: FichaOrder
  usedKeys: string[]
  saved: InvoiceRecord | undefined
  onSave: (file: XmlFile) => void
  onRemove: () => void
}

export function XmlBox({ order, usedKeys, saved, onSave, onRemove }: XmlBoxProps) {
  const [error, setError] = useState<string | null>(null)
  const [refused, setRefused] = useState<string[]>([])
  const [pending, setPending] = useState<{ file: XmlFile; problems: string[] } | null>(null)

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError(null)
    setRefused([])
    setPending(null)
    if (file.size > MAX_XML_BYTES) {
      setError('O arquivo é grande demais para ser o XML de uma nota.')
      return
    }
    const xml = await file.text()
    const result = parseInvoiceXml(xml)
    if (!result.ok) {
      setError(result.error)
      return
    }

    const chosen = { info: result.info, xml, fileName: file.name }
    const { errors, warnings } = checkInvoice(result.info, order, usedKeys)
    if (errors.length > 0) setRefused(errors)
    else if (warnings.length > 0) setPending({ file: chosen, problems: warnings })
    else onSave(chosen)
  }

  return (
    <div className="mt-4 flex flex-col gap-2 rounded-lg border border-slate-200 p-3">
      {saved ? (
        <>
          <p className="text-sm font-semibold text-green-800">
            Nota nº {saved.number} guardada{saved.issuedOn && `, emitida em ${formatDate(saved.issuedOn)}`}.
          </p>
          <p className="break-all text-sm text-slate-600">
            Arquivo: {invoiceFileName(saved.order.name, saved.accessKey)}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => downloadXml(saved)}>
              Baixar XML
            </button>
            <button type="button" className={secondaryButtonClass} onClick={onRemove}>
              Apagar
            </button>
          </div>
        </>
      ) : (
        <label className={`${secondaryButtonClass} cursor-pointer self-start focus-within:outline-2 focus-within:outline-brand-600`}>
          Anexar XML da nota
          <input type="file" accept=".xml,text/xml,application/xml" className="sr-only" onChange={choose} />
        </label>
      )}

      {pending && !saved && (
        <div role="alert" className="flex flex-col gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
          {pending.problems.map((problem) => (
            <p key={problem}>{problem}</p>
          ))}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => {
                onSave(pending.file)
                setPending(null)
              }}
            >
              Guardar mesmo assim
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => setPending(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {refused.length > 0 && !saved && (
        <div role="alert" className="flex flex-col gap-1 rounded-md bg-red-50 p-3 text-sm text-red-900">
          <p className="font-semibold">Nota recusada, não foi guardada.</p>
          {refused.map((reason) => (
            <p key={reason}>{reason}</p>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  )
}
