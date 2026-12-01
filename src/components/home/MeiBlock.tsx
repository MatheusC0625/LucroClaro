import { Link } from 'react-router-dom'
import { useMeiData } from '../../hooks/useMeiData'
import { formatPercent } from '../../services/format/percent'
import { AnimatedMoney } from '../ui/AnimatedMoney'
import { linkClass } from '../ui/styles'
import { StatBlock } from './StatBlock'

export function MeiBlock() {
  const { today, summary } = useMeiData()

  if (!summary) return null

  const exceeded = summary.exceededBy > 0
  const tone = exceeded ? 'text-red-800' : summary.level === 'warning' ? 'text-amber-800' : 'text-slate-600'

  return (
    <StatBlock title="Limite do MEI" icon="shield">
      <p className={`text-2xl font-bold ${exceeded ? 'text-red-700' : ''}`}>
        <AnimatedMoney cents={exceeded ? summary.exceededBy : summary.remaining} />
      </p>
      <p className={`text-sm ${tone}`}>
        {exceeded ? 'Acima do limite' : 'Ainda cabem'} em {today.slice(0, 4)}. Usado: {formatPercent(summary.ratio)}.{' '}
        <Link to="/mei" className={linkClass}>
          Ver
        </Link>
      </p>
    </StatBlock>
  )
}
