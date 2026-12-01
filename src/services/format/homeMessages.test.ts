import { describe, expect, it } from 'vitest'
import { calculateGoalProgress } from '../calculations/goals'
import { describeGoalAchieved, describeGoalStatus } from './homeMessages'

describe('mensagens de meta', () => {
  it('mostra quanto falta para a meta', () => {
    const progress = calculateGoalProgress(8200, 10000)!
    expect(describeGoalAchieved(progress, 'revenue')).toBe('Você vendeu R$ 82,00 de R$ 100,00.')
    expect(describeGoalAchieved(progress, 'profit')).toBe('Você lucrou R$ 82,00 de R$ 100,00.')
    expect(describeGoalStatus(progress)).toBe('Faltam R$ 18,00 para bater sua meta.')
  })

  it('comemora a meta batida e mostra quanto passou', () => {
    expect(describeGoalStatus(calculateGoalProgress(12000, 10000)!)).toBe(
      'Meta batida! Você passou R$ 20,00.',
    )
    expect(describeGoalStatus(calculateGoalProgress(10000, 10000)!)).toBe('Meta batida!')
  })
})
