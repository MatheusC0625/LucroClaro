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
    title: 'Parte 2: ver o resultado no Lucro Claro',
    steps: [
      {
        title: 'Solte o arquivo na tela Importar',
        instructions: [
          'Arraste o arquivo para a área tracejada, ou clique nela para escolher.',
          'Pronto: o app lê o arquivo, guarda as vendas e abre a Início sozinho.',
        ],
        image: {
          src: '/tutorial/enviar-arquivo.png',
          alt: 'Área tracejada com o texto "Arraste o relatório aqui ou clique para escolher"',
        },
      },
      {
        title: 'Informe o valor de compra e veja o lucro',
        instructions: [
          'Digite quanto você pagou em 1 unidade de cada produto. É só uma vez.',
          'O valor de venda é opcional: com ele o app mostra quanto deve sobrar em cada venda.',
          'O lucro e o gráfico aparecem completos quando todos os produtos tiverem o valor de compra.',
        ],
        image: {
          src: '/tutorial/inicio-custos.png',
          alt: 'Início com o resumo do mês, o gráfico de vendas e os campos de valor de compra de cada produto',
        },
      },
    ],
  },
]
