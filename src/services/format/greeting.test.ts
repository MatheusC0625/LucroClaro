import { describe, expect, it } from 'vitest'
import { describeGreeting, getDayPart } from './greeting'

const at = (day: number, hour: number) => new Date(2026, 11, day, hour, 30)

describe('getDayPart', () => {
  it('separa o dia em quatro partes', () => {
    expect([0, 4, 5, 11, 12, 17, 18, 23].map(getDayPart)).toEqual([
      'dawn',
      'dawn',
      'morning',
      'morning',
      'afternoon',
      'afternoon',
      'night',
      'night',
    ])
  })
})

describe('describeGreeting', () => {
  it('chama a pessoa pelo nome', () => {
    expect(describeGreeting(at(1, 22), 'Matheus').text).toBe('Uma consulta noturna, Matheus?')
  })

  it('funciona sem nome', () => {
    expect(describeGreeting(at(1, 9), '   ').text).toBe('Bom dia')
  })

  it('varia a frase conforme o dia, sem mudar durante o mesmo dia', () => {
    expect(describeGreeting(at(2, 19), 'Ana').text).toBe('Boa noite, Ana')
    expect(describeGreeting(at(2, 23), 'Ana').text).toBe('Boa noite, Ana')
    expect(describeGreeting(at(3, 19), 'Ana').text).toBe('Fechando o dia, Ana?')
    expect(describeGreeting(at(4, 19), 'Ana').text).toBe('Uma consulta noturna, Ana?')
  })
})
