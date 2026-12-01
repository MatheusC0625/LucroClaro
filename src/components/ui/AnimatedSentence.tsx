import { splitMoney } from '../../services/format/moneyParts'
import { AnimatedMoney } from './AnimatedMoney'

export function AnimatedSentence({ text }: { text: string }) {
  const parts = splitMoney(text)

  return parts.map((part, index) => {
    if (part.kind === 'text') return <span key={`text-${index}`}>{part.text}</span>
    const position = parts.slice(0, index).filter((previous) => previous.kind === 'money').length
    return <AnimatedMoney key={`money-${position}`} cents={part.cents} />
  })
}
