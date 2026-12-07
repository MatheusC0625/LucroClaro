import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import './index.css'
import { AccountProvider } from './app/AccountProvider'
import { DataModeProvider } from './app/DataModeProvider'
import { router } from './app/router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataModeProvider>
      <AccountProvider>
        <RouterProvider router={router} />
      </AccountProvider>
    </DataModeProvider>
  </StrictMode>,
)
