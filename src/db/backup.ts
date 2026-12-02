import { BACKUP_SETTING_KEYS, type BackupData } from '../services/backup/backupFile'
import type { LucroClaroDatabase } from './database'
import { getDatabase } from './databases'

export async function exportAll(db: LucroClaroDatabase): Promise<BackupData> {
  const [orders, products, extraCosts, feeSettings, settings] = await Promise.all([
    db.orders.toArray(),
    db.products.toArray(),
    db.extraCosts.toArray(),
    db.feeSettings.toArray(),
    db.settings.toArray(),
  ])

  return {
    orders,
    products,
    extraCosts,
    feeSettings,
    settings: settings.filter((setting) => BACKUP_SETTING_KEYS.includes(setting.key)),
  }
}

export async function restoreAll(db: LucroClaroDatabase, data: BackupData): Promise<void> {
  await db.transaction('rw', [db.orders, db.products, db.extraCosts, db.feeSettings, db.settings], async () => {
    await Promise.all([
      db.orders.clear(),
      db.products.clear(),
      db.extraCosts.clear(),
      db.feeSettings.clear(),
      db.settings.clear(),
    ])
    await db.orders.bulkPut(data.orders)
    await db.products.bulkPut(data.products)
    await db.extraCosts.bulkPut(data.extraCosts)
    await db.feeSettings.bulkPut(data.feeSettings)
    await db.settings.bulkPut(data.settings)
  })
}

export const exportRealData = () => exportAll(getDatabase('real'))

export const restoreRealData = (data: BackupData) => restoreAll(getDatabase('real'), data)
