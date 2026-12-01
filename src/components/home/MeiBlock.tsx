import { Link } from 'react-router-dom'
import { useMeiData } from '../../hooks/useMeiData'
import { formatCurrency } from '../../services/format/currency'
import { formatPercent } from '../../services/format/percent'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { Icon } from '../ui/Icon'
import { ProgressBar } from '../ui/ProgressBar'
import { cardClass, linkClass, sectionTitleClass } from '../ui/styles'

const toneByLevel = { ok: 'neutral', warning: 'warning', exceeded: 'danger', 'far-exceeded': 'danger' } as const

export function MeiBlock() {
  const { today, summary } = useMeiData()

  if (!summary) return null

  const exceeded = summary.exceededBy > 0
  const used = `Usado: ${formatPercent(summary.ratio)} do limite de ${formatCurrency(summary.limit)}.`

  return (
    <section aria-labelledby="inicio-mei" className={`${cardClass} flex flex-col gap-3`}>
      <h2 id="inicio-mei" className={`flex items-center gap-2 ${sectionTitleClass}`}>
        <Icon name="shield" className="h-4 w-4 text-brand-700" />
        Limite do MEI
      </h2>
      <p>
        <span className={`block text-2xl font-bold ${exceeded ? 'text-red-700' : ''}`}>
          <AnimatedMoney cents={exceeded ? summary.exceededBy : summary.remaining} />
        </span>
        <span className="text-sm text-slate-600">
          {exceeded ? 'acima do limite' : 'ainda cabem'} em {today.slice(0, 4)}
        </span>
      </p>
      <ProgressBar ratio={summary.ratio} label={used} tone={toneByLevel[summary.level]} />
      <p className="text-sm text-slate-600">{used}</p>
      <Link to="/mei" className={`self-start text-sm ${linkClass}`}>
        Ver controle MEI
      </Link>
    </section>
  )
}
