import { describe, expect, it } from 'vitest'
import { calculateGoalProgress } from '../calculations/goals'
import { formatCurrency } from './currency'
import { describeGoalAchieved, describeGoalStatus, describeMonthlyPace } from './homeMessages'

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

describe('describeMonthlyPace', () => {
  const pace = { expected: 14516, expectedRatio: 1 / 31 }

  it('avisa quando está abaixo, com o ideal em porcentagem e em reais', () => {
    expect(describeMonthlyPace({ ...pace, status: 'behind' })).toBe(
      `Um pouco abaixo do ritmo: o ideal até hoje é 3% (${formatCurrency(14516)}).`,
    )
  })

  it('confirma quando está no ritmo', () => {
    expect(describeMonthlyPace({ ...pace, status: 'on-track' })).toBe(
      'No ritmo certo: você já passou dos 3% esperados para hoje.',
    )
  })
})
