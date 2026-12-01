import type { Cents } from './money'

export interface ProductVersion {
  id: string
  name: string
  salePrice: Cents
  unitCost: Cents
}

export interface Product {
  sku: string
  name: string
  unitCost: Cents
  salePrice?: Cents
  versions?: ProductVersion[]
}
