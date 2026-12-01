import { describe, expect, it } from 'vitest'
import { formatCurrency } from './currency'
import { splitMoney } from './moneyParts'

describe('splitMoney', () => {
  it('separa os valores em reais do restante da frase', () => {
    expect(splitMoney(`Você faturou ${formatCurrency(123456)} este ano. Cabem ${formatCurrency(90)}.`)).toEqual([
      { kind: 'text', text: 'Você faturou ' },
      { kind: 'money', cents: 123456 },
      { kind: 'text', text: ' este ano. Cabem ' },
      { kind: 'money', cents: 90 },
      { kind: 'text', text: '.' },
    ])
  })

  it('mantém o sinal de valores negativos', () => {
    expect(splitMoney(formatCurrency(-500))).toEqual([{ kind: 'money', cents: -500 }])
  })

  it('devolve a frase inteira quando não há valor', () => {
    expect(splitMoney('Escolha dois meses diferentes.')).toEqual([
      { kind: 'text', text: 'Escolha dois meses diferentes.' },
    ])
  })
})
