import { Link } from 'react-router-dom'
import { cardClass, primaryButtonClass } from '../components/ui/styles'

export function NotFoundPage() {
  return (
    <section className={`${cardClass} max-w-prose`}>
      <h1 className="text-2xl font-normal tracking-tight">Página não encontrada</h1>
      <p className="mt-2 text-slate-700">
        Este endereço não existe no Lucro Claro. Confira se ele foi digitado certo ou volte para o início.
      </p>
      <Link to="/" className={`${primaryButtonClass} mt-4 inline-block`}>
        Voltar ao início
      </Link>
    </section>
  )
}
