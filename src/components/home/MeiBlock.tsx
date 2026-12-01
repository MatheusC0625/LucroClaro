import { Link } from 'react-router-dom'
import { useMeiData } from '../../hooks/useMeiData'
import { formatCurrency } from '../../services/format/currency'
import { formatPercent } from '../../services/format/percent'
import { linkClass } from '../ui/styles'
import { StatBlock, UsageBar } from './StatBlock'

const toneByLevel = { ok: 'ok', warning: 'warning', exceeded: 'danger', 'far-exceeded': 'danger' } as const

export function MeiBlock() {
  const { today, summary } = useMeiData()

  if (!summary) return null

  const limit = formatCurrency(summary.limit)
  const tone = toneByLevel[summary.level]

  return (
    <StatBlock
      title="Limite do MEI"
      icon="shield"
      value={formatPercent(summary.ratio)}
      caption={`usado em ${today.slice(0, 4)}`}
      footnote={
        <>
          {summary.exceededBy > 0 ? 'Passou do limite em ' : 'Ainda cabem '}
          {formatCurrency(summary.exceededBy > 0 ? summary.exceededBy : summary.remaining)}.{' '}
          <Link to="/mei" className={linkClass}>
            Ver controle MEI
          </Link>
        </>
      }
    >
      <UsageBar
        label="Faturado"
        value={formatCurrency(summary.yearRevenue)}
        total={limit}
        ratio={summary.ratio}
        tone={tone}
      />
      {summary.projection && (
        <UsageBar
          label="Previsão do ano"
          value={formatCurrency(summary.projection.projectedYearTotal)}
          total={limit}
          ratio={summary.projection.projectedYearTotal / summary.limit}
          tone={summary.projection.projectedYearTotal > summary.limit ? 'warning' : tone}
        />
      )}
    </StatBlock>
  )
}
