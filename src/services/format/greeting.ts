export type DayPart = 'dawn' | 'morning' | 'afternoon' | 'night'

export interface Greeting {
  dayPart: DayPart
  text: string
}

const phrases: Record<DayPart, ((who: string) => string)[]> = {
  dawn: [
    (who) => `Uma consulta de madrugada${who}?`,
    (who) => `Números antes de dormir${who}?`,
  ],
  morning: [
    (who) => `Bom dia${who}`,
    (who) => `Café e números${who}?`,
    (who) => `Vamos ver as vendas${who}?`,
  ],
  afternoon: [
    (who) => `Boa tarde${who}`,
    (who) => `Uma pausa para ver o lucro${who}?`,
    (who) => `Como vão as vendas${who}?`,
  ],
  night: [
    (who) => `Uma consulta noturna${who}?`,
    (who) => `Boa noite${who}`,
    (who) => `Fechando o dia${who}?`,
  ],
}

export function getDayPart(hour: number): DayPart {
  if (hour < 5) return 'dawn'
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'night'
}

export function describeGreeting(now: Date, name: string): Greeting {
  const dayPart = getDayPart(now.getHours())
  const options = phrases[dayPart]
  const phrase = options[(now.getDate() - 1) % options.length]
  const trimmed = name.trim()

  return { dayPart, text: phrase(trimmed === '' ? '' : `, ${trimmed}`) }
}
