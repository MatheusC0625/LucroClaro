export type Media = 'sem-texto' | 'texto' | 'foto' | 'video'

export type Topic = 'produto' | 'entrega' | 'tamanho' | 'cor' | 'defeito' | 'demora' | 'embalagem' | 'geral'

export interface ReplyTemplate {
  id: string
  stars: number[]
  topic: Topic
  fits: Media[]
  text: string
}

export interface ReplySettings {
  store: string
  emoji: string
}

export interface ReplyFilter {
  stars: number | null
  media: Media | null
  topic: Topic | null
}
