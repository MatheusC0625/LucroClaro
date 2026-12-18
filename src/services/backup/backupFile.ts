import type { ExtraCost, FeeSettings } from '../../types/cost'
import type { Order } from '../../types/order'
import type { ISODate } from '../../types/period'
import type { Product } from '../../types/product'
import { formatDate, isValidISODate } from '../format/date'

export const BACKUP_APP = 'lucro-claro'
export const BACKUP_VERSION = 1
export const BACKUP_SETTING_KEYS = ['goal', 'mei', 'reports', 'replies']

export interface BackupSetting {
  key: string
  value: unknown
}

export interface BackupData {
  orders: Order[]
  products: Product[]
  extraCosts: ExtraCost[]
  feeSettings: FeeSettings[]
  settings: BackupSetting[]
}

export interface BackupFile extends BackupData {
  app: string
  version: number
  exportedAt: string
}

export type ParseResult = { ok: true; data: BackupData; exportedAt: string } | { ok: false; error: string }

const ORDER_STATUSES = ['completed', 'pending', 'cancelled', 'returned']
const ORDER_SOURCES = ['spreadsheet', 'demo', 'shopee-api']

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown): value is string => typeof value === 'string' && value !== ''
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const isOptionalNumber = (value: unknown) => value === undefined || isNumber(value)

function isItem(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.sku === 'string' &&
    isText(value.name) &&
    isNumber(value.quantity) &&
    value.quantity >= 1 &&
    isNumber(value.total) &&
    isOptionalNumber(value.payout)
  )
}

function isOrder(value: unknown): boolean {
  return (
    isRecord(value) &&
    isText(value.id) &&
    typeof value.createdDate === 'string' &&
    isValidISODate(value.createdDate) &&
    ORDER_STATUSES.includes(value.status as string) &&
    ORDER_SOURCES.includes(value.source as string) &&
    isNumber(value.shippingPaidBySeller) &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(isItem) &&
    (value.settled === undefined || typeof value.settled === 'boolean')
  )
}

function isVersion(value: unknown): boolean {
  return isRecord(value) && isText(value.id) && isText(value.name) && isNumber(value.salePrice) && isNumber(value.unitCost)
}

function isProduct(value: unknown): boolean {
  return (
    isRecord(value) &&
    isText(value.sku) &&
    isText(value.name) &&
    isNumber(value.unitCost) &&
    isOptionalNumber(value.salePrice) &&
    (value.versions === undefined || (Array.isArray(value.versions) && value.versions.every(isVersion)))
  )
}

function isExtraCost(value: unknown): boolean {
  return isRecord(value) && isText(value.id) && isText(value.name) && isNumber(value.amount) && typeof value.active === 'boolean'
}

function isFee(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.effectiveFrom === 'string' &&
    isValidISODate(value.effectiveFrom) &&
    isNumber(value.commissionPercent) &&
    isNumber(value.fixedFeePerItem)
  )
}

function isSetting(value: unknown): boolean {
  return isRecord(value) && BACKUP_SETTING_KEYS.includes(value.key as string)
}

export function buildBackup(data: BackupData, exportedAt: string): BackupFile {
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt, ...data }
}

export function backupFileName(date: ISODate): string {
  return `lucro-claro-backup-${date}.json`
}

export function parseBackup(text: string): ParseResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'Este arquivo não é um backup do Lucro Claro.' }
  }

  if (!isRecord(parsed) || parsed.app !== BACKUP_APP) {
    return { ok: false, error: 'Este arquivo não é um backup do Lucro Claro.' }
  }
  if (parsed.version !== BACKUP_VERSION) {
    return { ok: false, error: 'Este backup é de uma versão que não consigo ler.' }
  }

  const lists = {
    orders: isOrder,
    products: isProduct,
    extraCosts: isExtraCost,
    feeSettings: isFee,
    settings: isSetting,
  }
  for (const [name, check] of Object.entries(lists)) {
    const list = parsed[name]
    if (!Array.isArray(list) || !list.every(check)) {
      return { ok: false, error: 'O backup está incompleto ou com dados fora do formato. Nada foi alterado.' }
    }
  }

  return {
    ok: true,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '',
    data: {
      orders: parsed.orders as Order[],
      products: parsed.products as Product[],
      extraCosts: parsed.extraCosts as ExtraCost[],
      feeSettings: parsed.feeSettings as FeeSettings[],
      settings: parsed.settings as BackupSetting[],
    },
  }
}

export function describeBackupData(data: BackupData): string {
  const orders = data.orders.length
  const products = data.products.length
  const dates = data.orders.map((order) => order.createdDate).sort()
  const range =
    orders === 0 ? '' : dates[0] === dates[orders - 1] ? ` de ${formatDate(dates[0])}` : ` de ${formatDate(dates[0])} a ${formatDate(dates[orders - 1])}`

  return `${orders} ${orders === 1 ? 'pedido' : 'pedidos'}${range}, ${products} ${products === 1 ? 'produto' : 'produtos'}`
}
