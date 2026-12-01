import { describe, expect, it } from 'vitest'
import { formatCurrency } from './currency'
import { describeProfitChange } from './dashboardMessages'

const october = { profit: 5000, label: 'em outubro de 2026' }

describe('describeProfitChange', () => {
  it('diz quanto o lucro subiu ou caiu', () => {
    expect(describeProfitChange(8000, october)).toBe(`${formatCurrency(3000)} a mais do que em outubro de 2026.`)
    expect(describeProfitChange(2000, october)).toBe(`${formatCurrency(3000)} a menos do que em outubro de 2026.`)
  })

  it('avisa quando o lucro é igual', () => {
    expect(describeProfitChange(5000, october)).toBe('O mesmo lucro que em outubro de 2026.')
  })

  it('trata a falta de comparação', () => {
    expect(describeProfitChange(5000, null)).toBe('Sem outro mês para comparar o lucro.')
  })
})
