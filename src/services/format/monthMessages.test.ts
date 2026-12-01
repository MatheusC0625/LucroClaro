import { describe, expect, it } from 'vitest'
import type { MonthReport } from '../calculations/monthReport'
import { describeMonthComparison, formatMonth, formatShortMonth } from './monthMessages'

const report = (month: string, revenue: number, profit: number, unknownCostSkus: string[] = []) =>
  ({ month, summary: { revenue, profit, unknownCostSkus } }) as unknown as MonthReport

describe('formatMonth', () => {
  it('escreve o mês por extenso', () => {
    expect(formatMonth('2026-11')).toBe('novembro de 2026')
    expect(formatMonth('2025-01')).toBe('janeiro de 2025')
  })
})

describe('formatShortMonth', () => {
  it('abrevia o mês para caber no gráfico', () => {
    expect(formatShortMonth('2026-11')).toBe('nov/26')
    expect(formatShortMonth('2025-01')).toBe('jan/25')
  })
})

describe('describeMonthComparison', () => {
  it('diz quanto o segundo mês lucrou a mais ou a menos', () => {
    expect(describeMonthComparison(report('2026-10', 100, 5000), report('2026-11', 100, 8000))).toBe(
      'Em novembro de 2026 você lucrou R$ 30,00 a mais do que em outubro de 2026.',
    )
    expect(describeMonthComparison(report('2026-10', 100, 8000), report('2026-11', 100, 5000))).toContain(
      'R$ 30,00 a menos',
    )
  })

  it('compara as vendas enquanto faltar custo', () => {
    const text = describeMonthComparison(report('2026-10', 1000, 0, ['A']), report('2026-11', 3000, 0))
    expect(text).toBe(
      'Em novembro de 2026 você vendeu R$ 20,00 a mais do que em outubro de 2026. Informe os custos para comparar o lucro.',
    )
  })

  it('trata empate e mês repetido', () => {
    expect(describeMonthComparison(report('2026-10', 1, 100), report('2026-11', 1, 100))).toContain('mesmo valor')
    expect(describeMonthComparison(report('2026-11', 1, 1), report('2026-11', 1, 1))).toContain('dois meses diferentes')
  })
})
