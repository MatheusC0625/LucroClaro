import { createContext } from 'react'

export type View = 'day' | 'month'

export interface ViewValue {
  view: View
  setView: (view: View) => void
}

export const ViewContext = createContext<ViewValue | null>(null)
