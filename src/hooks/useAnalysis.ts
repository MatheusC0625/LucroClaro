import { useEffect, useState } from 'react'
import type { Repositories } from '../db/repositories'
import type { CostContext } from '../services/calculations/profit'
import type { Order } from '../types/order'
import type { Product } from '../types/product'
import { useDataMode } from './useDataMode'

interface AnalysisData {
  orders: Order[]
  context: CostContext
}

async function loadAnalysis(repos: Repositories): Promise<AnalysisData> {
  const [orders, context] = await Promise.all([repos.getOrders(), repos.getCostContext()])
  return { orders, context }
}

export function useAnalysis() {
  const { repos, mode } = useDataMode()
  const [data, setData] = useState<AnalysisData | null>(null)

  useEffect(() => {
    let cancelled = false
    loadAnalysis(repos).then((loaded) => {
      if (!cancelled) setData(loaded)
    })
    return () => {
      cancelled = true
    }
  }, [repos, mode])

  async function saveProduct(product: Product) {
    await repos.saveProduct(product)
    setData(await loadAnalysis(repos))
  }

  return { data, saveProduct }
}
