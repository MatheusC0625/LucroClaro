import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Layout } from '../components/layout/Layout'
import { AccountPage } from '../pages/AccountPage'
import { ComparePage } from '../pages/ComparePage'
import { FaqPage } from '../pages/FaqPage'
import { HomePage } from '../pages/HomePage'
import { ImportPage } from '../pages/ImportPage'
import { InvoicePage } from '../pages/InvoicePage'
import { MeiPage } from '../pages/MeiPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { ProfitByProductPage } from '../pages/ProfitByProductPage'
import { ReplyPage } from '../pages/ReplyPage'
import { SettingsPage } from '../pages/SettingsPage'
import { ProductsPage } from '../pages/ProductsPage'

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/analise',
        element: <Navigate to="/" replace />,
      },
      {
        path: '/importar',
        element: <ImportPage />,
      },
      {
        path: '/como-importar',
        element: <Navigate to="/importar" replace />,
      },
      {
        path: '/produtos',
        element: <ProductsPage />,
      },
      {
        path: '/comparar',
        element: <ComparePage />,
      },
      {
        path: '/lucro-por-produto',
        element: <ProfitByProductPage />,
      },
      {
        path: '/mei',
        element: <MeiPage />,
      },
      {
        path: '/ajuda',
        element: <FaqPage />,
      },
      {
        path: '/notas',
        element: <InvoicePage />,
      },
      {
        path: '/respostas',
        element: <ReplyPage />,
      },
      {
        path: '/configuracoes',
        element: <SettingsPage />,
      },
      {
        path: '/conta',
        element: <AccountPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
