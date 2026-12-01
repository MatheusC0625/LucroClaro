import type { Cents } from '../../types/money'
import { parseCurrencyInput } from './currency'

export type SentencePart = { kind: 'text'; text: string } | { kind: 'money'; cents: Cents }

const MONEY = /(-?R\$\s?\d[\d.]*,\d{2})/

export function splitMoney(sentence: string): SentencePart[] {
  return sentence.split(MONEY).flatMap((piece, index): SentencePart[] => {
    if (piece === '') return []
    if (index % 2 === 0) return [{ kind: 'text', text: piece }]
    const negative = piece.startsWith('-')
    const cents = parseCurrencyInput(negative ? piece.slice(1) : piece)
    if (cents === null) return [{ kind: 'text', text: piece }]
    return [{ kind: 'money', cents: negative ? -cents : cents }]
  })
}
