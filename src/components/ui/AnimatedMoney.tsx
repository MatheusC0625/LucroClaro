import NumberFlow from '@number-flow/react'
import { useEffect, useState } from 'react'
import type { Cents } from '../../types/money'

export function AnimatedMoney({ cents }: { cents: Cents }) {
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(cents / 100))
    return () => cancelAnimationFrame(frame)
  }, [cents])

  return (
    <NumberFlow
      value={shown}
      locales="pt-BR"
      format={{ style: 'currency', currency: 'BRL' }}
      className="whitespace-nowrap align-baseline tabular-nums [line-height:0.85] [--number-flow-mask-height:0.15em]"
    />
  )
}
