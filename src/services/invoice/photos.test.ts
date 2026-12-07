import { describe, expect, it } from 'vitest'
import { colorOf, findPhoto, listColors } from './photos'

describe('colorOf', () => {
  it('tira o tamanho e fica com a cor', () => {
    expect(colorOf('Preto,39/40')).toBe('Preto')
    expect(colorOf('37/38,Branco')).toBe('Branco')
    expect(colorOf('Rosa com botons,36')).toBe('Rosa com botons')
    expect(colorOf('GG')).toBe('')
    expect(colorOf('')).toBe('')
  })
})

describe('findPhoto', () => {
  const photos = { 'Chinelo - Branco': 'data:branco', Chinelo: 'data:geral', Meia: 'data:meia' }

  it('usa a mesma foto para todos os tamanhos da cor', () => {
    expect(findPhoto(photos, 'Chinelo', 'Branco,35/36')).toBe('data:branco')
    expect(findPhoto(photos, 'Chinelo', 'branco,39/40')).toBe('data:branco')
  })

  it('não mostra a foto de outra cor', () => {
    expect(findPhoto(photos, 'Chinelo', 'Preto,39/40')).toBeUndefined()
  })

  it('usa a foto do produto quando não há cor', () => {
    expect(findPhoto(photos, 'Meia', '')).toBe('data:meia')
    expect(findPhoto(photos, 'Meia', '39/40')).toBe('data:meia')
  })

  it('aproveita foto guardada antes com o tamanho junto', () => {
    expect(findPhoto({ 'Chinelo - Rosa,37/38': 'data:rosa' }, 'Chinelo', 'Rosa,39/40')).toBe('data:rosa')
  })
})

describe('listColors', () => {
  it('lista cada cor uma vez, com ou sem foto', () => {
    const photos = { 'Chinelo - Preto': '', 'Chinelo - Branco,35/36': 'data:um', Chinelo: 'data:geral', Meia: 'x' }

    expect(listColors(photos, ['Chinelo'])).toEqual([
      { color: 'Branco', image: 'data:um' },
      { color: 'Preto', image: '' },
    ])
  })
})
