import { describe, expect, it } from 'vitest'
import { cleanSettings, filterReplies, renderReply } from './replies'
import { TEMPLATES } from './templates'

const none = { store: '', emoji: '' }

describe('renderReply', () => {
  it('usa o nome da loja e o emoji quando existem', () => {
    const text = '{loja|Nossa equipe} agradece a sua avaliação!{emoji}'

    expect(renderReply(text, { store: 'Chinelos da Ma', emoji: '💛' })).toBe('Chinelos da Ma agradece a sua avaliação! 💛')
  })

  it('sem loja e sem emoji a frase continua certa', () => {
    const text = 'Conte com {loja|a gente}!{emoji}'

    expect(renderReply(text, none)).toBe('Conte com a gente!')
  })

  it('o nome digitado não vira código nem mexe no resto do texto', () => {
    expect(cleanSettings({ store: '  Loja {emoji} | $& da Ma  ', emoji: '' }).store).toBe('Loja emoji $& da Ma')
    expect(renderReply('{loja|x}', { store: '$&', emoji: '' })).toBe('$&')
  })

  it('guarda só os primeiros emojis', () => {
    expect(cleanSettings({ store: '', emoji: '😊💛✨🌸🙏' }).emoji).toBe('😊💛✨')
  })
})

describe('filterReplies', () => {
  it('filtra pela nota', () => {
    const replies = filterReplies({ stars: 1, media: null, topic: null })

    expect(replies.length).toBeGreaterThan(0)
    expect(replies.every((reply) => reply.stars.includes(1))).toBe(true)
  })

  it('"só estrelas" mostra apenas respostas que não falam de comentário, foto ou vídeo', () => {
    const replies = filterReplies({ stars: 5, media: 'sem-texto', topic: null })

    expect(replies.length).toBeGreaterThan(0)
    expect(replies.every((reply) => reply.fits.includes('sem-texto'))).toBe(true)
  })

  it('com foto, as respostas da foto vêm primeiro e as de texto completam', () => {
    const replies = filterReplies({ stars: 5, media: 'foto', topic: null })
    const firstText = replies.findIndex((reply) => !reply.fits.includes('foto'))

    expect(replies[0].fits).toContain('foto')
    expect(firstText).toBeGreaterThan(0)
    expect(replies.slice(firstText).every((reply) => !reply.fits.includes('foto'))).toBe(true)
    expect(replies.some((reply) => reply.fits.includes('video'))).toBe(false)
  })

  it('filtra pelo assunto', () => {
    const replies = filterReplies({ stars: 2, media: null, topic: 'defeito' })

    expect(replies.length).toBeGreaterThan(0)
    expect(replies.every((reply) => reply.topic === 'defeito')).toBe(true)
  })

  it('sem filtro mostra tudo', () => {
    expect(filterReplies({ stars: null, media: null, topic: null })).toHaveLength(TEMPLATES.length)
  })

  it('toda nota tem resposta para cada tipo de avaliação', () => {
    for (const stars of [1, 2, 3, 4, 5]) {
      for (const media of ['sem-texto', 'texto', 'foto', 'video'] as const) {
        expect(filterReplies({ stars, media, topic: null }).length, `${stars} estrelas, ${media}`).toBeGreaterThan(0)
      }
    }
  })
})

describe('textos das respostas', () => {
  const filled = { store: 'Loja Teste', emoji: '😊' }

  it('têm identificador único e nenhum código sobrando', () => {
    expect(new Set(TEMPLATES.map((reply) => reply.id)).size).toBe(TEMPLATES.length)
    for (const reply of TEMPLATES) {
      for (const settings of [none, filled]) {
        const text = renderReply(reply.text, settings)
        expect(text, reply.id).not.toMatch(/[{}|]/)
        expect(text, reply.id).not.toMatch(/ {2}|\s[.!?,]/)
        expect(text.length, reply.id).toBeGreaterThan(30)
      }
    }
  })

  it('não prometem reembolso, não pedem para mudar a nota e não usam o nome do comprador', () => {
    const forbidden = /reembols|estorn|devolvemos|mudar a nota|alterar a (nota|avalia)|trocar a (nota|avalia)|melhorar a nota|\bcaro\b|\bcara\b|querid/i
    for (const reply of TEMPLATES) expect(reply.text, reply.id).not.toMatch(forbidden)
  })

  it('respostas para nota baixa ou média não levam emoji', () => {
    for (const reply of TEMPLATES.filter((item) => item.stars.every((star) => star <= 3))) {
      expect(reply.text, reply.id).not.toContain('{emoji}')
    }
  })
})
