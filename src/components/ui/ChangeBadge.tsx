import { formatChange } from '../../services/format/percent'

interface ChangeBadgeProps {
  percent: number | null
  lowerIsBetter?: boolean
}

export function ChangeBadge({ percent, lowerIsBetter = false }: ChangeBadgeProps) {
  if (percent === null) return null

  const tone =
    percent === 0
      ? 'border-slate-200 bg-slate-50 text-slate-700'
      : percent > 0 !== lowerIsBetter
        ? 'border-green-200 bg-green-50 text-green-800'
        : 'border-red-200 bg-red-50 text-red-800'

  return (
    <span className={`change-badge rounded-md border px-1.5 py-0.5 text-xs font-semibold ${tone}`}>{formatChange(percent)}</span>
  )
}
