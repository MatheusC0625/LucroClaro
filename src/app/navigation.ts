import type { IconName } from '../components/ui/Icon'

export interface NavItem {
  path: string
  label: string
  icon: IconName
}

export const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Geral',
    items: [
      { path: '/', label: 'Início', icon: 'home' },
      { path: '/comparar', label: 'Comparar meses', icon: 'compare' },
      { path: '/lucro-por-produto', label: 'Lucro por produto', icon: 'list' },
    ],
  },
  {
    title: 'Loja',
    items: [
      { path: '/importar', label: 'Importar', icon: 'upload' },
      { path: '/produtos', label: 'Produtos e custos', icon: 'box' },
      { path: '/mei', label: 'Controle MEI', icon: 'shield' },
    ],
  },
  {
    title: 'Ajuda e configurações',
    items: [
      { path: '/ajuda', label: 'Perguntas frequentes', icon: 'book' },
      { path: '/como-importar', label: 'Exportar na Shopee', icon: 'help' },
      { path: '/produtos?aba=extras', label: 'Custos extras', icon: 'tag' },
      { path: '/produtos?aba=taxas', label: 'Taxas da Shopee', icon: 'percent' },
      { path: '/configuracoes', label: 'Backup dos dados', icon: 'download' },
    ],
  },
]
