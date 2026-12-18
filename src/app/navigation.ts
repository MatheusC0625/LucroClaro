import type { IconName } from '../components/ui/Icon'
import { cloudEnabled } from '../services/cloud/instance'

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
      { path: '/notas', label: 'Ficha para notas', icon: 'receipt' },
      { path: '/produtos', label: 'Produtos e custos', icon: 'box' },
      { path: '/respostas', label: 'Respostas às avaliações', icon: 'chat' },
      { path: '/mei', label: 'Controle MEI', icon: 'shield' },
    ],
  },
  {
    title: 'Ajuda e configurações',
    items: [
      ...(cloudEnabled ? [{ path: '/conta', label: 'Minha conta', icon: 'idcard' as const }] : []),
      { path: '/ajuda', label: 'Perguntas frequentes', icon: 'book' },
      { path: '/produtos?aba=extras', label: 'Custos extras', icon: 'tag' },
      { path: '/produtos?aba=taxas', label: 'Taxas da Shopee', icon: 'percent' },
      { path: '/configuracoes', label: 'Backup dos dados', icon: 'download' },
    ],
  },
]
