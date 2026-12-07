import { useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Modal } from '../components/ui/Modal'
import { PageHeader } from '../components/ui/PageHeader'
import {
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
  sectionTitleClass,
} from '../components/ui/styles'
import { exportRealData, restoreRealData } from '../db/backup'
import { useDataMode } from '../hooks/useDataMode'
import { cloudEnabled } from '../services/cloud/instance'
import {
  backupFileName,
  buildBackup,
  describeBackupData,
  parseBackup,
  type BackupData,
} from '../services/backup/backupFile'
import { todayISO } from '../services/format/date'

const MAX_BACKUP_BYTES = 50 * 1024 * 1024

interface Pending {
  data: BackupData
  fileName: string
  current: string
}

export function SettingsPage() {
  const { setMode } = useDataMode()
  const navigate = useNavigate()
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<Pending | null>(null)
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    setError(null)
    try {
      const data = await exportRealData()
      const text = JSON.stringify(buildBackup(data, new Date().toISOString()))
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
      link.download = backupFileName(todayISO())
      link.click()
      URL.revokeObjectURL(link.href)
      setMessage(`Backup salvo: ${describeBackupData(data)}.`)
    } catch {
      setError('Não consegui montar o backup neste navegador.')
    } finally {
      setBusy(false)
    }
  }

  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setMessage(null)
    setError(null)
    if (file.size > MAX_BACKUP_BYTES) {
      setError('O arquivo é grande demais para ser um backup do Lucro Claro.')
      return
    }

    const result = parseBackup(await file.text())
    if (!result.ok) {
      setError(result.error)
      return
    }
    setPending({ data: result.data, fileName: file.name, current: describeBackupData(await exportRealData()) })
  }

  async function restore() {
    if (!pending) return
    setBusy(true)
    try {
      await restoreRealData(pending.data)
      setPending(null)
      setMode('real')
      navigate('/')
    } catch {
      setPending(null)
      setError('Não consegui restaurar o backup neste navegador. Seus dados continuam como estavam.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Configurações">Guarde uma cópia dos seus dados e restaure quando precisar.</PageHeader>

      <section aria-labelledby="config-backup" className={`${cardClass} flex flex-col gap-4`}>
        <div>
          <h2 id="config-backup" className={sectionTitleClass}>
            Backup dos dados
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            {cloudEnabled ? 'Sem entrar em uma conta, seus' : 'Seus'} dados ficam só neste navegador. Se você limpar o navegador ou trocar de computador, eles somem. O
            backup é um arquivo com seus pedidos, produtos, custos e metas, sem nenhum dado de comprador (as notas guardadas na Ficha para notas não entram nele). Guarde em um
            lugar seguro, como o Google Drive.
          </p>
          <p className="mt-1 text-sm text-slate-600">O backup é dos seus dados reais, não da demonstração.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={primaryButtonClass} onClick={download} disabled={busy}>
            Baixar backup
          </button>
          <label className={`${secondaryButtonClass} cursor-pointer`}>
            Restaurar de um backup
            <input type="file" accept=".json,application/json" className="sr-only" onChange={chooseFile} />
          </label>
        </div>

        {message && (
          <p role="status" className="text-sm font-medium text-green-800">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-red-800">
            {error}
          </p>
        )}
      </section>

      {pending && (
        <Modal title="Restaurar este backup?" onClose={() => setPending(null)}>
          <div className="flex flex-col gap-3 text-sm">
            <p>
              O arquivo <strong>{pending.fileName}</strong> tem {describeBackupData(pending.data)}.
            </p>
            <p>
              Hoje, neste navegador: {pending.current}. Restaurar <strong>substitui</strong> o que está aqui pelo
              conteúdo do arquivo.
            </p>
            <div className="mt-2 flex flex-wrap justify-end gap-2">
              <button type="button" className={secondaryButtonClass} onClick={() => setPending(null)}>
                Cancelar
              </button>
              <button type="button" className={primaryButtonClass} onClick={restore} disabled={busy}>
                Substituir os dados
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}
