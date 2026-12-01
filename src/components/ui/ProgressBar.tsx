interface ProgressBarProps {
  ratio: number
  label: string
  tone?: 'ok' | 'warning' | 'danger'
}

const toneClass = {
  ok: 'bg-brand-600',
  warning: 'bg-amber-500',
  danger: 'bg-red-600',
}

export function ProgressBar({ ratio, label, tone = 'ok' }: ProgressBarProps) {
  const percent = Math.floor(Math.min(Math.max(ratio, 0), 1) * 100)

  return (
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
  )
}
