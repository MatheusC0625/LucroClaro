export interface GuideImage {
  src: string
  alt: string
}

export interface GuideStep {
  title: string
  text: string
  image?: GuideImage
}

export interface ReportGuide {
  id: 'renda' | 'pedidos'
  label: string
  summary: string
  steps: GuideStep[]
  notes: string[]
}

export const SHOPEE_ARTICLE_URL = 'https://seller.shopee.com.br/edu/article/19426/tudo-sobre-minha-renda'

export const reportGuides: ReportGuide[] = [
  {
    id: 'renda',
    label: 'Minha Renda',
    summary: 'Traz o valor real que caiu na sua carteira. Baixe pelo computador.',
    steps: [
      {
        title: 'Abra Minha Renda',
        text: 'Na Central do Vendedor, em Finanças, clique em Minha Renda. A Shopee pede a senha da sua conta.',
        image: {
          src: '/tutorial/shopee-menu.png',
          alt: 'Menu lateral da Central do Vendedor com Finanças e Minha Renda destacados',
        },
      },
      {
        title: 'Exporte',
        text: 'Em Detalhes da renda, abra Pedidos Completos, escolha o período e clique em Exportar.',
        image: {
          src: '/tutorial/shopee-exportar.png',
          alt: 'Quadro Detalhes da renda com a aba Pedidos Completos e o botão Exportar destacados',
        },
      },
      {
        title: 'Baixe o arquivo',
        text: 'Abra a lista ao lado de Exportar e clique em Baixar no arquivo que começa com "Income". Não precisa abrir nem alterar.',
        image: {
          src: '/tutorial/shopee-baixar.png',
          alt: 'Janela Relatórios mais recentes com o botão Baixar destacado',
        },
      },
    ],
    notes: [
      'Só traz pedidos que a Shopee já pagou, o que leva alguns dias.',
      'Não informa a quantidade vendida: o site conta 1 unidade por produto em cada pedido.',
    ],
  },
  {
    id: 'pedidos',
    label: 'Pedidos',
    summary: 'Traz as vendas de hoje, inclusive as ainda não pagas, com o lucro estimado.',
    steps: [
      {
        title: 'Abra Meus Pedidos',
        text: 'Na Central do Vendedor, abra Meus Pedidos e escolha a aba que quer, como A Enviar ou Todos.',
      },
      {
        title: 'Exporte',
        text: 'Escolha o período e clique em Exportar.',
      },
      {
        title: 'Baixe o arquivo',
        text: 'Baixe o arquivo que começa com "Order" e solte aqui em cima.',
      },
    ],
    notes: [
      'Quando o Minha Renda chegar, o valor real substitui a estimativa.',
      'Um relatório da aba A Enviar traz só os pedidos que ainda não foram enviados.',
    ],
  },
]
