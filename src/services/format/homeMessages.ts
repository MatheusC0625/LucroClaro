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
  const goal = `${formatPercent(Math.floor(pace.expectedRatio * 100) / 100)} (${formatCurrency(pace.expected)})`

  switch (pace.status) {
    case 'on-track':
      return `No ritmo certo: o esperado até hoje era ${goal}.`
    case 'within-today':
      return `No ritmo certo: até o fim de hoje, o ideal é chegar a ${goal}.`
    case 'behind':
      return `Abaixo do ritmo: o esperado até hoje era ${goal}.`
  }
}
