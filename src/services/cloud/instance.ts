import { createCloudClient } from './client'
import { readCloudConfig } from './config'

const config = readCloudConfig(import.meta.env?.VITE_SUPABASE_URL, import.meta.env?.VITE_SUPABASE_ANON_KEY)

export const cloudClient = config
  ? createCloudClient(config, {
      getItem: (key) => localStorage.getItem(key),
      setItem: (key, value) => localStorage.setItem(key, value),
      removeItem: (key) => localStorage.removeItem(key),
    })
  : null

export const cloudEnabled = cloudClient !== null
