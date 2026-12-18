import type { ReplyTemplate } from './types'

export const TEMPLATES: ReplyTemplate[] = [
  { id: 'estrelas-5-a', stars: [5], topic: 'geral', fits: ['sem-texto'], text: 'Agradecemos a sua avaliação! Ficamos felizes que o pedido tenha chegado direitinho. Volte sempre!{emoji}' },
  { id: 'estrelas-5-b', stars: [5], topic: 'geral', fits: ['sem-texto'], text: 'Valeu pelas estrelas! Cada avaliação nos incentiva a continuar caprichando. Conte com {loja|a gente}!{emoji}' },
  { id: 'estrelas-4', stars: [4], topic: 'geral', fits: ['sem-texto'], text: 'Agradecemos a sua avaliação! Se tiver qualquer sugestão para melhorarmos, é só chamar no chat.{emoji}' },
  { id: 'estrelas-3', stars: [3], topic: 'geral', fits: ['sem-texto'], text: 'Agradecemos a avaliação! Se algo não saiu como você esperava, chame a gente no chat: queremos entender e ajudar.' },
  { id: 'estrelas-baixa', stars: [1, 2], topic: 'geral', fits: ['sem-texto'], text: 'Sentimos muito que o pedido não tenha agradado. Não encontramos o motivo na avaliação e gostaríamos de entender e ajudar. Pode nos chamar no chat?' },

  { id: 'texto-45-a', stars: [4, 5], topic: 'geral', fits: ['texto'], text: 'Agradecemos o carinho e o comentário! Ficamos muito felizes que você tenha gostado. Qualquer coisa, é só chamar no chat.{emoji}' },
  { id: 'texto-45-b', stars: [4, 5], topic: 'geral', fits: ['texto'], text: 'Que bom saber que deu tudo certo! Comentários como o seu nos motivam a continuar caprichando. Volte sempre!{emoji}' },
  { id: 'texto-5', stars: [5], topic: 'geral', fits: ['texto'], text: '{loja|Nossa equipe} agradece a sua avaliação e a confiança na compra! Esperamos você de novo em breve.{emoji}' },
  { id: 'texto-3', stars: [3], topic: 'geral', fits: ['texto'], text: 'Agradecemos o seu comentário. Sentimos que a experiência não tenha sido perfeita e queremos entender melhor o que aconteceu. Pode nos chamar no chat?' },
  { id: 'texto-baixa-a', stars: [1, 2], topic: 'geral', fits: ['texto'], text: 'Sentimos muito que a sua experiência não tenha sido boa. Queremos resolver: por favor, chame a gente no chat para vermos o que aconteceu.' },
  { id: 'texto-baixa-b', stars: [1, 2], topic: 'geral', fits: ['texto'], text: 'Lamentamos o ocorrido e agradecemos o seu retorno, ele nos ajuda a melhorar. Pedimos que chame a gente no chat para tentarmos resolver da melhor forma.' },

  { id: 'produto-45-a', stars: [4, 5], topic: 'produto', fits: ['texto'], text: 'Ficamos felizes que a qualidade tenha agradado! Cada pedido é preparado com cuidado, e saber que chegou como você esperava é o melhor retorno.{emoji}' },
  { id: 'produto-5', stars: [5], topic: 'produto', fits: ['texto'], text: 'Que alegria ler isso! O produto é escolhido com carinho, e ver que você aprovou nos deixa muito felizes. Agradecemos a preferência!{emoji}' },
  { id: 'produto-3', stars: [3], topic: 'produto', fits: ['texto'], text: 'Agradecemos o retorno sobre o produto. Queremos entender o que não correspondeu ao que você esperava. Chame a gente no chat para conversarmos.' },

  { id: 'entrega-45', stars: [4, 5], topic: 'entrega', fits: ['texto'], text: 'Que bom que a entrega foi tranquila! Agradecemos a avaliação e a confiança.{emoji}' },
  { id: 'entrega-5', stars: [5], topic: 'entrega', fits: ['texto'], text: 'Ficamos felizes que o pedido tenha chegado rapidinho! Cuidamos para despachar o quanto antes. Agradecemos a avaliação!{emoji}' },

  { id: 'tamanho-45', stars: [4, 5], topic: 'tamanho', fits: ['texto'], text: 'Que bom que o tamanho serviu certinho! Se precisar de outro tamanho ou modelo, é só chamar.{emoji}' },
  { id: 'tamanho-3', stars: [3], topic: 'tamanho', fits: ['texto'], text: 'Agradecemos o retorno sobre o tamanho. Chame a gente no chat para vermos as opções e ajudarmos a encontrar a medida certa.' },
  { id: 'tamanho-baixa', stars: [1, 2], topic: 'tamanho', fits: ['texto'], text: 'Sentimos muito que o tamanho não tenha servido. Chame a gente no chat para vermos juntos o que é possível fazer.' },

  { id: 'cor-45', stars: [4, 5], topic: 'cor', fits: ['texto'], text: 'Que bom que a cor agradou! Ficamos felizes que o produto seja como você imaginou.{emoji}' },
  { id: 'cor-3', stars: [3], topic: 'cor', fits: ['texto'], text: 'Agradecemos o aviso sobre a cor. Chame a gente no chat para entendermos melhor o que aconteceu e vermos como ajudar.' },
  { id: 'cor-baixa', stars: [1, 2], topic: 'cor', fits: ['texto'], text: 'Sentimos muito que a cor tenha ficado diferente do que você esperava. Chame a gente no chat para conversarmos e tentarmos resolver.' },

  { id: 'embalagem-45', stars: [4, 5], topic: 'embalagem', fits: ['texto'], text: 'Agradecemos o elogio! Capricho na embalagem para que tudo chegue bem protegido.{emoji}' },
  { id: 'embalagem-baixa', stars: [1, 2, 3], topic: 'embalagem', fits: ['texto'], text: 'Sentimos muito que o pedido tenha chegado com a embalagem em mau estado. Chame a gente no chat para entendermos o que aconteceu e vermos como ajudar.' },

  { id: 'defeito-3', stars: [3], topic: 'defeito', fits: ['texto'], text: 'Lamentamos o problema com o produto e agradecemos o aviso. Chame a gente no chat com o número do pedido para verificarmos a melhor solução.' },
  { id: 'defeito-baixa-a', stars: [1, 2], topic: 'defeito', fits: ['texto'], text: 'Lamentamos muito o problema com o produto. Por favor, chame a gente no chat com o número do pedido: vamos verificar a melhor solução para você.' },
  { id: 'defeito-baixa-b', stars: [1, 2], topic: 'defeito', fits: ['texto'], text: 'Sentimos muito que o produto tenha chegado com problema. Isso não é o que queremos entregar. Chame a gente no chat para resolvermos.' },

  { id: 'demora-3', stars: [3], topic: 'demora', fits: ['texto'], text: 'Sentimos pela demora na entrega e agradecemos a sua paciência. Seguimos atentos para que os próximos pedidos cheguem mais rápido.' },
  { id: 'demora-baixa', stars: [1, 2], topic: 'demora', fits: ['texto'], text: 'Pedimos desculpas pelo atraso na entrega. Entendemos o transtorno e queremos ajudar: chame a gente no chat para vermos o que aconteceu.' },

  { id: 'foto-45-a', stars: [4, 5], topic: 'geral', fits: ['foto'], text: 'Adoramos a foto! Ver o produto com você é o que mais nos alegra. Agradecemos por compartilhar.{emoji}' },
  { id: 'foto-5', stars: [5], topic: 'geral', fits: ['foto'], text: 'Que foto linda! Agradecemos por mostrar o produto e ajudar outras pessoas a comprarem com mais segurança.{emoji}' },
  { id: 'foto-3', stars: [3], topic: 'geral', fits: ['foto'], text: 'Agradecemos por enviar a foto, ela ajuda a entendermos o que aconteceu. Chame a gente no chat para conversarmos.' },
  { id: 'foto-baixa', stars: [1, 2], topic: 'geral', fits: ['foto'], text: 'Agradecemos por enviar a foto, ela nos ajuda a entender o que aconteceu. Sentimos muito e queremos resolver: chame a gente no chat.' },

  { id: 'video-45', stars: [4, 5], topic: 'geral', fits: ['video'], text: 'Que vídeo bacana! Agradecemos por mostrar o produto em uso, isso ajuda outras pessoas a comprarem com mais segurança.{emoji}' },
  { id: 'video-baixa', stars: [1, 2, 3], topic: 'geral', fits: ['video'], text: 'Agradecemos por enviar o vídeo, ele nos ajuda a entender o que aconteceu. Sentimos muito e queremos ajudar: chame a gente no chat.' },
]
