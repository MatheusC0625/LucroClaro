export interface NavGroup {
  title: string
  items: { path: string; label: string }[]
}

export const navGroups: NavGroup[] = [
  {
    title: 'Visão geral',
    items: [
      { path: '/', label: 'Início' },
      { path: '/comparar', label: 'Comparar meses' },
      { path: '/lucro-por-produto', label: 'Lucro por produto' },
    ],
  },
  {
    title: 'Sua loja',
    items: [
      { path: '/importar', label: 'Importar' },
      { path: '/produtos', label: 'Produtos e custos' },
      { path: '/mei', label: 'Controle MEI' },
    ],
  },
  {
    title: 'Ajuda',
    items: [
      { path: '/como-importar', label: 'Exportar na Shopee' },
      { path: '/produtos?aba=extras', label: 'Custos extras' },
      { path: '/produtos?aba=taxas', label: 'Taxas da Shopee' },
    ],
  },
]
