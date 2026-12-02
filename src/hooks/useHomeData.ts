import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_GOAL } from '../config/defaults'
import { buildHomeSummary } from '../services/calculations/homeSummary'
import type { CostContext } from '../services/calculations/profit'
import { todayISO } from '../services/format/date'
import type { Goal } from '../types/goal'
import type { Order } from '../types/order'
import type { Product } from '../types/product'
import type { ReportsByKind } from '../types/report'
import { useDataMode } from './useDataMode'

interface RawHomeData {
  orders: Order[]
  context: CostContext
  goal: Goal
  reports: ReportsByKind
}

const EMPTY_CONTEXT: CostContext = { products: [], extraCosts: [], feeSettings: [] }

export function useHomeData() {
  const { repos, mode } = useDataMode()
  const [raw, setRaw] = useState<RawHomeData | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const [orders, context, goal, reports] = await Promise.all([
        repos.getOrders(),
        repos.getCostContext(),
        repos.getGoal(),
        repos.getReports(),
      ])
      if (!cancelled) setRaw({ orders, context, goal, reports })
    }

    load()
    return () => {
      cancelled = true
    }
  }, [repos, mode])

  const today = todayISO()
  const summary = useMemo(
    () => (raw ? buildHomeSummary(raw.orders, raw.context, raw.goal, today) : null),
    [raw, today],
  )

  async function saveGoal(goal: Goal) {
    await repos.saveGoal(goal)
    setRaw((current) => (current ? { ...current, goal } : current))
  }

  async function saveProduct(product: Product) {
    await repos.saveProduct(product)
    const context = await repos.getCostContext()
    setRaw((current) => (current ? { ...current, context } : current))
  }

  return {
    today,
    summary,
    goal: raw?.goal ?? DEFAULT_GOAL,
    orders: raw?.orders ?? [],
    reports: raw?.reports ?? {},
    context: raw?.context ?? EMPTY_CONTEXT,
    hasOrders: raw ? raw.orders.length > 0 : null,
    saveGoal,
    saveProduct,
  }
}
