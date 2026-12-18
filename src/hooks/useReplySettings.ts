import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'
import { replySettingsStore } from '../db/replySettings'
import type { ReplySettings } from '../services/replies/types'

export function useReplySettings() {
  const [settings, setSettings] = useState<ReplySettings | null>(null)

  useEffect(() => {
    const subscription = liveQuery(() => replySettingsStore.get()).subscribe({
      next: setSettings,
      error: () => setSettings({ store: '', emoji: '' }),
    })
    return () => subscription.unsubscribe()
  }, [])

  return { settings, save: replySettingsStore.save }
}
