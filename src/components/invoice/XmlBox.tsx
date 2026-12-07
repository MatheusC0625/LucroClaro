import { useState, type ChangeEvent } from 'react'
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
  orderDocument: string
  usedKeys: string[]
  saved: InvoiceRecord | undefined
  onSave: (file: XmlFile) => void
  onRemove: () => void
}

export function XmlBox({ orderDocument, usedKeys, saved, onSave, onRemove }: XmlBoxProps) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<{ file: XmlFile; problems: string[] } | null>(null)

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError(null)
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
    const problems = checkInvoice(result.info, orderDocument, usedKeys)
    if (problems.length > 0) setPending({ file: chosen, problems })
    else onSave(chosen)
  }

  return (
    <div className="mt-4 flex flex-col gap-2 rounded-lg border border-slate-200 p-3">
      {saved ? (
        <>
          <p className="text-sm font-semibold text-green-800">
            Nota nº {saved.number} guardada{saved.issuedOn && `, emitida em ${formatDate(saved.issuedOn)}`}.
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

      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  )
}
