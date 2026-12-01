import type { GoalMetric } from '../../types/goal'
import type { Cents } from '../../types/money'
import type { ISODate } from '../../types/period'
import { lastDayOfMonth } from '../format/date'
import type { ProfitSummary } from './profit'

export interface GoalProgress {
  target: Cents
  achieved: Cents
  remaining: Cents
  ratio: number
  reached: boolean
  exceededBy: Cents
}

export function calculateGoalProgress(
  achieved: Cents,
  target: Cents,
): GoalProgress | null {
  if (target <= 0) return null

  return {
    target,
    achieved,
    remaining: Math.max(0, target - achieved),
    ratio: achieved / target,
    reached: achieved >= target,
    exceededBy: Math.max(0, achieved - target),
  }
}

export function pickGoalMetric(summary: ProfitSummary, metric: GoalMetric): Cents {
  return metric === 'revenue' ? summary.revenue : summary.profit
}

export interface GoalPace {
  expected: Cents
  expectedRatio: number
  status: 'on-track' | 'within-today' | 'behind'
}

export function calculateMonthlyPace(progress: GoalProgress, today: ISODate): GoalPace {
  const day = Number(today.slice(8, 10))
  const days = Number(lastDayOfMonth(today).slice(8, 10))
  const expectedBy = (count: number) => Math.round((progress.target * count) / days)
  const expected = expectedBy(day)

  const status =
    progress.achieved >= expected
      ? 'on-track'
      : progress.achieved >= expectedBy(day - 1)
        ? 'within-today'
        : 'behind'

  return { expected, expectedRatio: day / days, status }
}
