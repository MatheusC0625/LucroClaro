import type { IconName } from '../components/ui/Icon'

export interface NavItem {
  path: string
  label: string
  icon: IconName
}

export const navItems: NavItem[] = [
  { path: '/', label: 'Início', icon: 'home' },
  { path: '/importar', label: 'Importar', icon: 'upload' },
  { path: '/produtos', label: 'Produtos e custos', icon: 'box' },
  { path: '/comparar', label: 'Comparar meses', icon: 'compare' },
  { path: '/lucro-por-produto', label: 'Lucro por produto', icon: 'list' },
  { path: '/mei', label: 'Controle MEI', icon: 'shield' },
]

export const shortcuts: NavItem[] = [
  { path: '/como-importar', label: 'Exportar na Shopee', icon: 'help' },
  { path: '/produtos?aba=extras', label: 'Custos extras', icon: 'tag' },
  { path: '/produtos?aba=taxas', label: 'Taxas da Shopee', icon: 'percent' },
]
