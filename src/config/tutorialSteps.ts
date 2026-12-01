export interface TutorialImage {
  src: string
  alt: string
}

export interface TutorialStep {
  title: string
  instructions: string[]
  image?: TutorialImage
}

export interface TutorialSection {
  id: string
  title: string
  steps: TutorialStep[]
}

export const SHOPEE_ARTICLE_URL = 'https://seller.shopee.com.br/edu/article/19426/tudo-sobre-minha-renda'

export const tutorialSections: TutorialSection[] = [
  {
    id: 'shopee',
    title: 'Parte 1: baixar o relatório na Shopee',
    steps: [
      {
        title: 'Abra a página Minha Renda',
        instructions: [
          'Entre na Central do Vendedor pelo computador. O aplicativo da Shopee mostra só a visão geral.',
          'No menu lateral, na parte de Finanças, clique em Minha Renda.',
          'Digite a senha da sua conta da Shopee quando ela pedir.',
        ],
      },
      {
        title: 'Baixe o relatório de renda',
        instructions: [
          'Vá em Detalhes da Renda e escolha Pedidos Completos.',
          'Selecione o período que quer analisar e exporte o relatório de renda.',
          'Salve o arquivo .xlsx no computador. Não precisa abrir nem alterar nada nele.',
        ],
      },
    ],
  },
  {
    id: 'lucro-claro',
    title: 'Parte 2: importar no Lucro Claro',
    steps: [
      {
        title: 'Troque para os seus dados',
        instructions: ['Na tela Importar, se aparecer o aviso da demonstração, clique em "Usar meus dados".'],
        image: {
          src: '/tutorial/usar-meus-dados.png',
          alt: 'Aviso "Você está na demonstração" com o botão "Usar meus dados"',
        },
      },
      {
        title: 'Envie o arquivo',
        instructions: ['Arraste o arquivo que você baixou para a área tracejada, ou clique nela para escolher.'],
        image: {
          src: '/tutorial/enviar-arquivo.png',
          alt: 'Área tracejada com o texto "Arraste o relatório aqui ou clique para escolher"',
        },
      },
      {
        title: 'Confira as colunas',
        instructions: [
          'O Lucro Claro reconhece as colunas sozinho.',
          'Se alguma coluna obrigatória aparecer como "Não usar", escolha a certa na lista.',
        ],
        image: {
          src: '/tutorial/conferir-colunas.png',
          alt: 'Quadro "Confira as colunas", com uma lista de escolha para cada informação do relatório',
        },
      },
      {
        title: 'Veja a prévia e importe',
        instructions: [
          'Confira a quantidade de pedidos, as datas e os valores.',
          'Se estiver certo, clique no botão "Importar".',
          'Pode importar o mesmo período de novo: pedido repetido é atualizado, não duplicado.',
        ],
        image: {
          src: '/tutorial/previa.png',
          alt: 'Pré-visualização com uma tabela de pedidos e o botão "Importar 5 pedidos"',
        },
      },
      {
        title: 'Confira o resultado',
        instructions: ['A tela mostra quantos pedidos entraram e se algum produto está sem custo.'],
        image: {
          src: '/tutorial/resultado.png',
          alt: 'Mensagem "Importação concluída" com o aviso de produtos sem custo',
        },
      },
      {
        title: 'Informe o custo dos produtos',
        instructions: [
          'Em "Produtos e custos", digite quanto você paga por 1 unidade de cada produto.',
          'Cadastre também os custos extras, como sacola e etiqueta. Sem isso o lucro aparece maior do que é.',
        ],
        image: {
          src: '/tutorial/informar-custos.png',
          alt: 'Lista "Falta o custo destes produtos", com um campo de custo para cada produto',
        },
      },
    ],
  },
]
