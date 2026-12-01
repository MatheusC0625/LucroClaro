import { describe, expect, it } from 'vitest'
import { calculateGoalProgress, calculateMonthlyPace, pickGoalMetric } from './goals'
import type { ProfitSummary } from './profit'

describe('calculateMonthlyPace', () => {
  const pace = (achieved: number, today: string) =>
    calculateMonthlyPace(calculateGoalProgress(achieved, 310000)!, today)

  it('calcula o esperado até o dia de hoje', () => {
    expect(pace(0, '2026-12-10')).toMatchObject({ expected: 100000, expectedRatio: 10 / 31 })
  })

  it('está no ritmo quando já alcançou o esperado', () => {
    expect(pace(100000, '2026-12-10').status).toBe('on-track')
  })

  it('não cobra o dia de hoje antes de ele acabar', () => {
    expect(pace(90000, '2026-12-10').status).toBe('within-today')
    expect(pace(0, '2026-12-01').status).toBe('within-today')
  })

  it('avisa quando está abaixo do ritmo', () => {
    expect(pace(89999, '2026-12-10').status).toBe('behind')
  })
})

describe('calculateGoalProgress', () => {
  it('mostra quanto falta para bater a meta', () => {
    const progress = calculateGoalProgress(7000, 10000)
    expect(progress).toMatchObject({
      remaining: 3000,
      ratio: 0.7,
      reached: false,
      exceededBy: 0,
    })
  })

  it('marca como batida e mostra quanto passou', () => {
    const progress = calculateGoalProgress(12000, 10000)
    expect(progress).toMatchObject({
      remaining: 0,
      ratio: 1.2,
      reached: true,
      exceededBy: 2000,
    })
  })

  it('meta batida exatamente conta como batida', () => {
    expect(calculateGoalProgress(10000, 10000)?.reached).toBe(true)
  })

  it('retorna null quando não há meta definida', () => {
    expect(calculateGoalProgress(5000, 0)).toBeNull()
  })

  it('com prejuízo, o progresso fica negativo mas o que falta nunca passa da meta', () => {
    const progress = calculateGoalProgress(-1000, 10000)
    expect(progress?.remaining).toBe(11000)
    expect(progress?.reached).toBe(false)
  })
})

describe('pickGoalMetric', () => {
  const summary = { revenue: 9000, profit: 3000 } as ProfitSummary

  it('escolhe faturamento ou lucro', () => {
    expect(pickGoalMetric(summary, 'revenue')).toBe(9000)
    expect(pickGoalMetric(summary, 'profit')).toBe(3000)
  })
})
