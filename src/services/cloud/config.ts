export interface CloudConfig {
  url: string
  key: string
}

function isSecretKey(key: string): boolean {
  if (key.startsWith('sb_secret_')) return true
  try {
    return atob(key.split('.')[1] ?? '').includes('"service_role"')
  } catch {
    return false
  }
}

export function readCloudConfig(url: string | undefined, key: string | undefined): CloudConfig | null {
  const cleanUrl = (url ?? '').trim().replace(/\/+$/, '')
  const cleanKey = (key ?? '').trim()
  if (!cleanUrl.startsWith('https://') || !cleanKey || isSecretKey(cleanKey)) return null
  return { url: cleanUrl, key: cleanKey }
}
