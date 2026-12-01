import { Link } from 'react-router-dom'
import { cardClass, primaryButtonClass } from '../components/ui/styles'
import { SHOPEE_ARTICLE_URL, tutorialSections } from '../config/tutorialSteps'

export function ImportTutorialPage() {
  return (
    <section className="flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold">Como importar as vendas da sua loja</h1>
        <p className="mt-2 max-w-prose text-slate-600">
          São duas partes: baixar o relatório na Shopee e enviar o arquivo aqui. Nas imagens do Lucro Claro, o relatório
          é um exemplo com dados inventados.
        </p>
      </div>

      {tutorialSections.map((section) => (
        <section key={section.id} aria-labelledby={`tutorial-${section.id}`} className="flex flex-col gap-4">
          <h2 id={`tutorial-${section.id}`} className="text-xl font-semibold">
            {section.title}
          </h2>

          <ol className="flex flex-col gap-4">
            {section.steps.map((step, index) => (
              <li key={step.title} className={cardClass}>
                <h3 className="flex items-center gap-3 font-semibold">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white"
                  >
                    {index + 1}
                  </span>
                  {step.title}
                </h3>
                <ul className="mt-3 flex list-disc flex-col gap-1 pl-5 text-slate-700">
                  {step.instructions.map((instruction) => (
                    <li key={instruction}>{instruction}</li>
                  ))}
                </ul>
                {step.image && (
                  <a href={step.image.src} target="_blank" rel="noreferrer" className="mt-4 block">
                    <img
                      src={step.image.src}
                      alt={step.image.alt}
                      loading="lazy"
                      className="h-auto max-w-full rounded-lg border border-slate-200"
                    />
                  </a>
                )}
              </li>
            ))}
          </ol>

          {section.id === 'shopee' && (
            <p className="text-sm text-slate-600">
              Telas da Central do Vendedor em 01/12/2026. Os menus podem mudar com o tempo. Para saber mais, veja o artigo{' '}
              <a href={SHOPEE_ARTICLE_URL} target="_blank" rel="noreferrer" className="font-semibold underline">
                Tudo sobre Minha Renda
              </a>
              , da Shopee.
            </p>
          )}
        </section>
      ))}

      <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-semibold">O que este relatório não traz</p>
        <ul className="mt-2 list-disc pl-5">
          <li>Pedidos que a Shopee ainda não pagou. Eles entram quando você baixar o relatório de novo.</li>
          <li>A quantidade vendida. O Lucro Claro conta 1 unidade por produto em cada pedido.</li>
        </ul>
      </div>

      <div>
        <Link to="/importar" className={primaryButtonClass}>
          Ir para a tela Importar
        </Link>
      </div>
    </section>
  )
}
