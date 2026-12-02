import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useDataMode } from '../hooks/useDataMode'
import { pickDefaultView } from '../services/import/reportInfo'
import type { ReportsByKind } from '../types/report'
import { ViewContext, type View } from './viewContext'

interface Choice {
  view: View
  signature: number
}

export function ViewProvider({ children }: { children: ReactNode }) {
  const { repos, mode } = useDataMode()
  const { key } = useLocation()
  const [reports, setReports] = useState<ReportsByKind>({})
  const [choice, setChoice] = useState<Choice | null>(null)

  useEffect(() => {
    let cancelled = false
    repos.getReports().then((found) => {
      if (!cancelled) setReports(found)
    })
    return () => {
      cancelled = true
    }
  }, [repos, mode, key])

  const signature = Math.max(0, ...Object.values(reports).map((info) => info?.importedAt ?? 0))
  const value = useMemo(
    () => ({
      view: choice && choice.signature === signature ? choice.view : pickDefaultView(reports),
      setView: (view: View) => setChoice({ view, signature }),
    }),
    [choice, signature, reports],
  )

  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}
