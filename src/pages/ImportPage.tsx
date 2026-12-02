import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ColumnMapper } from '../components/import/ColumnMapper'
import { FileDropzone } from '../components/import/FileDropzone'
import { ImportPreview } from '../components/import/ImportPreview'
import { cardClass } from '../components/ui/styles'
import { saveImportedOrders } from '../db/saveImportedOrders'
import { useDataMode } from '../hooks/useDataMode'
import { todayISO } from '../services/format/date'
import { canImportAutomatically, type ImportNotice } from '../services/import/autoImport'
import {
  missingRequiredFields,
  suggestMapping,
  type ColumnMapping,
  type ImportField,
} from '../services/import/columns'
import { normalizeOrders, type NormalizeResult } from '../services/import/normalizeOrders'
import { readSpreadsheetFile, type ParsedSheet } from '../services/import/readSpreadsheet'
import { describeReport, describeReportSummary } from '../services/import/reportInfo'
import { PageHeader } from '../components/ui/PageHeader'

const MAX_FILE_BYTES = 20 * 1024 * 1024

export function ImportPage() {
  const { setMode } = useDataMode()
  const navigate = useNavigate()
  const [sheet, setSheet] = useState<ParsedSheet | null>(null)
  const [mapping, setMapping] = useState<ColumnMapping>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [fileName, setFileName] = useState('')

  const missing = missingRequiredFields(mapping)
  const result = useMemo(
    () => (sheet && missing.length === 0 ? normalizeOrders(sheet.rows, mapping) : null),
    [sheet, mapping, missing.length],
  )

  async function save(imported: NormalizeResult, fileMapping: ColumnMapping, fileName: string) {
    const info = describeReport({ fileName, mapping: fileMapping, orders: imported.orders, today: todayISO(), now: Date.now() })
    const saved = await saveImportedOrders(imported.orders, info)
    const notice: ImportNotice = {
      report: info ? describeReportSummary(info) : undefined,
      added: saved.added,
      updated: saved.updated,
      warnings: [
        ...imported.warnings,
        ...(saved.kept > 0
          ? [`${saved.kept} ${saved.kept === 1 ? 'pedido já tinha' : 'pedidos já tinham'} o valor real da Shopee e foi mantido.`]
          : []),
      ],
      quantityAssumed: imported.quantityAssumed,
    }
    navigate('/', { state: notice })
    setMode('real')
  }

  async function handleFile(file: File) {
    setSheet(null)
    setError(null)
    if (file.size > MAX_FILE_BYTES) {
      setError('O arquivo é grande demais. Exporte um período menor na Central do Vendedor.')
      return
    }
    setBusy(true)
    try {
      const parsed = await readSpreadsheetFile(file)
      const suggested = suggestMapping(parsed.headers)
      const imported =
        missingRequiredFields(suggested).length === 0 ? normalizeOrders(parsed.rows, suggested) : null

      if (imported && canImportAutomatically(suggested, imported)) {
        await save(imported, suggested, file.name)
        return
      }
      setFileName(file.name)
      setSheet(parsed)
      setMapping(suggested)
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Não consegui ler este arquivo.')
    } finally {
      setBusy(false)
    }
  }

  async function handleManualImport() {
    if (!result) return
    setBusy(true)
    try {
      await save(result, mapping, fileName)
    } catch {
      setError('Não consegui guardar os pedidos neste navegador.')
    } finally {
      setBusy(false)
    }
  }

  function changeMapping(field: ImportField, columnIndex: number | undefined) {
    setMapping((current) => {
      const next = { ...current }
      if (columnIndex === undefined) delete next[field]
      else next[field] = columnIndex
      return next
    })
  }

  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Analisar a minha loja">
        Solte aqui o relatório que você baixou da Shopee. O resultado aparece na hora.
      </PageHeader>

      <FileDropzone onFile={handleFile} disabled={busy} />

      <p className="text-sm text-slate-600">
        Dica: o relatório <strong>Minha Renda</strong> traz o valor real, mas só depois que a Shopee libera o
        pagamento. Importe também o de <strong>Pedidos</strong> (Meus Pedidos, Exportar) para ver as vendas de hoje.
      </p>

      {busy && (
        <p role="status" className="text-slate-700">
          Lendo o arquivo...
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-900">
          {error}
        </p>
      )}

      {sheet ? (
        <>
          <p role="alert" className="rounded-lg bg-amber-50 p-4 text-amber-900">
            Não reconheci tudo neste arquivo. Se for o relatório "Minha Renda", baixe de novo e tente outra vez. Se for
            outro relatório, aponte as colunas abaixo.
          </p>
          <ColumnMapper headers={sheet.headers} mapping={mapping} onChange={changeMapping} />
          {result && <ImportPreview result={result} saving={busy} onImport={handleManualImport} />}
        </>
      ) : (
        <div className={cardClass}>
          <h2 className="font-semibold">Onde pego o arquivo?</h2>
          <ol className="mt-3 flex list-decimal flex-col gap-1 pl-5 text-slate-700">
            <li>Na Central do Vendedor: Finanças, depois Minha Renda.</li>
            <li>Em Pedidos Completos, escolha o período e clique em Exportar.</li>
            <li>Abra a lista ao lado de Exportar e clique em Baixar.</li>
          </ol>
          <Link to="/como-importar" className="mt-3 inline-block font-semibold text-brand-700 underline">
            Ver com imagens
          </Link>
        </div>
      )}

      <p className="text-sm text-slate-600">
        O arquivo é lido aqui no seu navegador e não é enviado para lugar nenhum. Seu nome, os dados do banco e os
        usuários dos compradores não são lidos nem guardados.
      </p>
    </section>
  )
}
