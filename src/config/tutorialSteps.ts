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
        image: {
          src: '/tutorial/shopee-menu.png',
          alt: 'Menu lateral da Central do Vendedor com Finanças e Minha Renda destacados',
        },
      },
      {
        title: 'Exporte o relatório',
        instructions: [
          'Em Detalhes da renda, clique em Pedidos Completos.',
          'O filtro de datas vem em "Essa Semana". Clique nele e escolha o período que quer analisar.',
          'Clique em Exportar.',
        ],
        image: {
          src: '/tutorial/shopee-exportar.png',
          alt: 'Quadro Detalhes da renda com a aba Pedidos Completos e o botão Exportar destacados',
        },
      },
      {
        title: 'Baixe o arquivo',
        instructions: [
          'Clique no ícone de lista ao lado de Exportar para abrir os Relatórios mais recentes.',
          'Clique em Baixar ao lado do arquivo que começa com "Income".',
          'Salve o arquivo .xlsx no computador. Não precisa abrir nem alterar nada nele.',
        ],
        image: {
          src: '/tutorial/shopee-baixar.png',
          alt: 'Janela Relatórios mais recentes com o botão Baixar destacado',
        },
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
