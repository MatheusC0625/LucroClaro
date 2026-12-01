interface ProgressBarProps {
  ratio: number
  label: string
  tone?: 'ok' | 'neutral' | 'warning' | 'danger'
  marker?: number
}

const toneClass = {
  ok: 'bg-meter',
  neutral: 'bg-slate-600',
  warning: 'bg-amber-500',
  danger: 'bg-red-600',
}

export function ProgressBar({ ratio, label, tone = 'ok', marker }: ProgressBarProps) {
  const percent = Math.floor(Math.min(Math.max(ratio, 0), 1) * 100)

  return (
    <div className="relative">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 w-full overflow-hidden rounded-full bg-brand-100"
      >
        <div
          className={`h-full rounded-full ${toneClass[tone]} transition-[width]`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {marker !== undefined && (
        <span
          aria-hidden="true"
          className="absolute -top-1.5 h-4.5 w-1 -translate-x-1/2 rounded-full bg-slate-900 ring-2 ring-card"
          style={{ left: `${Math.min(Math.max(marker, 0), 1) * 100}%` }}
        />
      )}
    </div>
  )
}
