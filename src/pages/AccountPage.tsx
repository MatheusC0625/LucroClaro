import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from '../components/ui/Modal'
import { PageHeader } from '../components/ui/PageHeader'
import {
  cardClass,
  inputClass,
  labelClass,
  linkClass,
  primaryButtonClass,
  secondaryButtonClass,
  sectionTitleClass,
} from '../components/ui/styles'
import { useAccount } from '../hooks/useAccount'
import { describeBackupData } from '../services/backup/backupFile'
import { cloudEnabled } from '../services/cloud/instance'
import type { SyncChoice } from '../services/sync/sync'

function Privacy() {
  return (
    <p className="text-sm text-slate-700">
      <strong>Vai para a conta:</strong> pedidos (sem dados de comprador), produtos, custos, taxas e metas.{' '}
      <strong>Fica só neste aparelho:</strong> notas fiscais guardadas, dados dos compradores e fotos.
    </p>
  )
}

function PasswordField({ id, label, value, onChange, isNew }: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  isNew: boolean
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="password"
        required
        minLength={isNew ? 8 : undefined}
        autoComplete={isNew ? 'new-password' : 'current-password'}
        className={inputClass}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

export function AccountPage() {
  const account = useAccount()
  const [creating, setCreating] = useState(false)
  const [address, setAddress] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [choice, setChoice] = useState<SyncChoice | null>(null)

  async function attempt(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      await action()
      setPassword('')
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Algo deu errado. Tente de novo.')
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void attempt(async () => {
      if (!creating) {
        await account.signIn(address.trim(), password)
        return
      }
      if ((await account.signUp(address.trim(), password)) === 'confirm-email') {
        setMessage('Quase lá: enviamos um e-mail. Clique no link para confirmar a conta e depois entre.')
        setCreating(false)
      }
    })
  }

  function forgot() {
    if (!address.trim()) {
      setError('Escreva o seu e-mail no campo acima e clique de novo em “Esqueci a senha”.')
      return
    }
    void attempt(async () => {
      await account.resetPassword(address.trim())
      setMessage('Se existir uma conta com este e-mail, enviamos o link para criar outra senha.')
    })
  }

  function saveNewPassword(event: FormEvent) {
    event.preventDefault()
    void attempt(async () => {
      await account.changePassword(password)
      setMessage('Senha trocada.')
    })
  }

  const header = <PageHeader title="Minha conta">Veja os mesmos dados no computador e no celular.</PageHeader>

  if (!cloudEnabled) {
    return (
      <section className="flex max-w-3xl flex-col gap-6">
        {header}
        <p className="text-slate-700">As contas ainda não estão ligadas neste site.</p>
      </section>
    )
  }

  const shownError = error ?? account.error

  return (
    <section className="flex max-w-xl flex-col gap-5">
      {header}

      {shownError && (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-900">
          {shownError}
        </p>
      )}
      {message && (
        <p role="status" className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
          {message}
        </p>
      )}

      {account.recovery && account.email ? (
        <form onSubmit={saveNewPassword} className={`${cardClass} flex flex-col gap-4`}>
          <h2 className={sectionTitleClass}>Crie uma nova senha</h2>
          <PasswordField id="nova-senha" label="Nova senha" value={password} onChange={setPassword} isNew />
          <button type="submit" className={primaryButtonClass} disabled={busy}>
            Salvar senha
          </button>
        </form>
      ) : account.email ? (
        <>
          <div className={`${cardClass} flex flex-col gap-3`}>
            <p className="break-all">
              Você entrou como <strong>{account.email}</strong>.
            </p>
            <p role="status" className="text-sm text-slate-700">
              {account.conflict
                ? 'Falta você escolher quais dados manter.'
                : account.status === 'syncing'
                  ? 'Salvando...'
                  : account.status === 'error'
                    ? 'Não consegui salvar na conta agora.'
                    : 'Dados deste aparelho salvos na conta.'}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondaryButtonClass} onClick={() => void account.syncNow()}>
                Atualizar agora
              </button>
              <button type="button" className={secondaryButtonClass} onClick={() => void attempt(account.signOut)}>
                Sair da conta
              </button>
            </div>
            <Privacy />
          </div>

          {account.conflict && (
            <div className={`${cardClass} flex flex-col gap-3`}>
              <h2 className={sectionTitleClass}>Os dados são diferentes. Quais ficam?</h2>
              <p className="text-sm">
                <strong>Neste aparelho:</strong> {describeBackupData(account.conflict.local)}.
              </p>
              <p className="text-sm">
                <strong>Na conta:</strong> {describeBackupData(account.conflict.remote)}.
              </p>
              <p className="text-sm text-slate-700">
                Quem não for escolhido é substituído. Se tiver dúvida, antes{' '}
                <Link to="/configuracoes" className={linkClass}>
                  baixe um backup
                </Link>
                .
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={primaryButtonClass} onClick={() => setChoice('cloud')}>
                  Usar os da conta
                </button>
                <button type="button" className={secondaryButtonClass} onClick={() => setChoice('local')}>
                  Usar os deste aparelho
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <form onSubmit={submit} className={`${cardClass} flex flex-col gap-4`}>
          <h2 className={sectionTitleClass}>{creating ? 'Criar conta' : 'Entrar'}</h2>
          <div>
            <label htmlFor="conta-email" className={labelClass}>
              E-mail
            </label>
            <input
              id="conta-email"
              type="email"
              required
              autoComplete="email"
              className={inputClass}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
            />
          </div>
          <PasswordField
            id="conta-senha"
            label={creating ? 'Senha (8 caracteres ou mais)' : 'Senha'}
            value={password}
            onChange={setPassword}
            isNew={creating}
          />
          <button type="submit" className={primaryButtonClass} disabled={busy}>
            {creating ? 'Criar minha conta' : 'Entrar'}
          </button>
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <button type="button" className={linkClass} onClick={() => setCreating(!creating)}>
              {creating ? 'Já tenho conta' : 'Criar uma conta'}
            </button>
            {!creating && (
              <button type="button" className={linkClass} onClick={forgot}>
                Esqueci a senha
              </button>
            )}
          </div>
          <Privacy />
        </form>
      )}

      {choice && (
        <Modal title="Substituir os dados?" onClose={() => setChoice(null)}>
          <p className="text-sm">
            {choice === 'cloud'
              ? 'Os dados deste aparelho serão trocados pelos da conta.'
              : 'Os dados da conta serão trocados pelos deste aparelho.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => setChoice(null)}>
              Cancelar
            </button>
            <button
              type="button"
              className={primaryButtonClass}
              onClick={() => {
                void account.syncNow(choice)
                setChoice(null)
              }}
            >
              Substituir
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
