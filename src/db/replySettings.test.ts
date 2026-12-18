import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { exportAll } from './backup'
import { LucroClaroDatabase } from './database'
import { createReplySettingsStore } from './replySettings'

describe('configuração das respostas', () => {
  it('começa vazia, guarda e entra no backup', async () => {
    const db = new LucroClaroDatabase('respostas-config')
    const store = createReplySettingsStore(db)
    expect(await store.get()).toEqual({ store: '', emoji: '' })

    await store.save({ store: ' Chinelos da Ma ', emoji: '💛' })

    expect(await store.get()).toEqual({ store: 'Chinelos da Ma', emoji: '💛' })
    expect((await exportAll(db)).settings.map((setting) => setting.key)).toEqual(['replies'])
  })
})
