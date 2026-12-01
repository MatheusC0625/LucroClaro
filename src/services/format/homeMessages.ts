import type { GoalProgress } from '../calculations/goals'
import type { GoalMetric } from '../../types/goal'
import { formatCurrency } from './currency'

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
