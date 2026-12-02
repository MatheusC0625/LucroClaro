import { useState } from 'react'
import { reportGuides, SHOPEE_ARTICLE_URL } from '../../config/tutorialSteps'
import { Tabs } from '../ui/Tabs'
import { cardClass, sectionTitleClass } from '../ui/styles'

export function ReportGuide() {
  const [tab, setTab] = useState<string>('renda')

  return (
    <section aria-labelledby="guia-relatorio" className={`${cardClass} flex flex-col gap-4`}>
      <div>
        <h2 id="guia-relatorio" className={sectionTitleClass}>
          Onde pego o arquivo?
        </h2>
        <p className="mt-1 text-sm text-slate-700">
          Você pode importar os dois relatórios da Shopee. Escolha qual quer baixar:
        </p>
      </div>

      <Tabs
        label="Qual relatório"
        activeId={tab}
        onChange={setTab}
        tabs={reportGuides.map((guide) => ({
          id: guide.id,
          label: guide.label,
          content: (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-slate-700">{guide.summary}</p>
              <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {guide.steps.map((step, index) => (
                  <li key={step.title} className="flex flex-col gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-on-brand"
                      >
                        {index + 1}
                      </span>
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-700">{step.text}</p>
                    {step.image && (
                      <a href={step.image.src} target="_blank" rel="noreferrer" aria-label={`Abrir a imagem: ${step.image.alt}`}>
                        <img
                          src={step.image.src}
                          alt={step.image.alt}
                          loading="lazy"
                          className="h-auto w-full rounded-md border border-slate-200"
                        />
                      </a>
                    )}
                  </li>
                ))}
              </ol>
              <ul className="list-disc pl-5 text-sm text-slate-600">
                {guide.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          ),
        }))}
      />

      <p className="text-sm text-slate-600">
        Telas da Central do Vendedor em 01/12/2026; os menus podem mudar. Mais detalhes no artigo{' '}
        <a href={SHOPEE_ARTICLE_URL} target="_blank" rel="noreferrer" className="font-semibold underline">
          Tudo sobre Minha Renda
        </a>
        , da Shopee.
      </p>
    </section>
  )
}
