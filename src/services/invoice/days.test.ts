import { describe, expect, it } from 'vitest'
import { issueDays } from './days'

describe('issueDays', () => {
  it('conta as notas por dia de emissão, do mais novo para o mais antigo', () => {
    const invoices = ['2026-12-05', '2026-12-07', '', '2026-12-07'].map((issuedOn) => ({ issuedOn }))

    expect(issueDays(invoices)).toEqual([
      { day: '2026-12-07', count: 2 },
      { day: '2026-12-05', count: 1 },
    ])
  })
})
