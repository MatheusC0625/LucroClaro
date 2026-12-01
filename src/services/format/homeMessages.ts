import type { GoalPace, GoalProgress } from '../calculations/goals'
import type { GoalMetric } from '../../types/goal'
import { formatCurrency } from './currency'
import { formatPercent } from './percent'

export function describeGoalAchieved(progress: GoalProgress, metric: GoalMetric): string {
  const verb = metric === 'revenue' ? 'vendeu' : 'lucrou'
  return `Você ${verb} ${formatCurrency(progress.achieved)} de ${formatCurrency(progress.target)}.`
}

export function describeGoalStatus(progress: GoalProgress): string {
  if (!progress.reached) {
    return `Faltam ${formatCurrency(progress.remaining)} para bater sua meta.`
  }
  if (progress.exceededBy === 0) return 'Meta batida!'
  return `Meta batida! Você passou ${formatCurrency(progress.exceededBy)}.`
}

export function describeMonthlyPace(pace: GoalPace): string {
  const percent = formatPercent(Math.floor(pace.expectedRatio * 100) / 100)

  return pace.status === 'on-track'
    ? `No ritmo certo: você já passou dos ${percent} esperados para hoje.`
    : `Um pouco abaixo do ritmo: o ideal até hoje é ${percent} (${formatCurrency(pace.expected)}).`
}
