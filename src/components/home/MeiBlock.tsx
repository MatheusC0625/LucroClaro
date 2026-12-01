import { Link } from 'react-router-dom'
import { useMeiData } from '../../hooks/useMeiData'
import { formatCurrency } from '../../services/format/currency'
import { formatPercent } from '../../services/format/percent'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { ProgressBar } from '../ui/ProgressBar'
import { linkClass } from '../ui/styles'
import { StatBlock } from './StatBlock'

const toneByLevel = { ok: 'neutral', warning: 'warning', exceeded: 'danger', 'far-exceeded': 'danger' } as const

export function MeiBlock() {
  const { today, summary } = useMeiData()

  if (!summary) return null

  const exceeded = summary.exceededBy > 0
  const used = `Você usou ${formatPercent(summary.ratio)} do limite de ${formatCurrency(summary.limit)}.`

  return (
    <StatBlock title="Limite do MEI" icon="shield">
      <p>
        <span className={`block text-3xl font-semibold ${exceeded ? 'text-red-700' : ''}`}>
          <AnimatedMoney cents={exceeded ? summary.exceededBy : summary.remaining} />
        </span>
        <span className="text-sm text-slate-600">
          {exceeded ? 'acima do limite' : 'ainda cabem'} em {today.slice(0, 4)}
        </span>
      </p>
      <ProgressBar ratio={summary.ratio} label={used} tone={toneByLevel[summary.level]} />
      <p className="text-sm text-slate-700">{used}</p>
      <Link to="/mei" className={`mt-auto self-start text-sm ${linkClass}`}>
        Ver controle MEI
      </Link>
    </StatBlock>
  )
}
