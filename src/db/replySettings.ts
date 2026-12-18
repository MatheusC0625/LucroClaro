import { cleanSettings } from '../services/replies/replies'
import type { ReplySettings } from '../services/replies/types'
import type { LucroClaroDatabase } from './database'
import { getDatabase } from './databases'

export const REPLIES_KEY = 'replies'

export function createReplySettingsStore(db: LucroClaroDatabase) {
  return {
    async get(): Promise<ReplySettings> {
      return cleanSettings((await db.settings.get(REPLIES_KEY))?.value)
    },

    async save(settings: ReplySettings): Promise<void> {
      await db.settings.put({ key: REPLIES_KEY, value: cleanSettings(settings) })
    },
  }
}

export const replySettingsStore = createReplySettingsStore(getDatabase('real'))
