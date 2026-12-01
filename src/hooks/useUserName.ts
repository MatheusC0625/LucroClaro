import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'lucro-claro-name'
const CHANGE_EVENT = 'lucro-claro-name-change'

function readName(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

function saveName(name: string) {
  try {
    if (name === '') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, name)
  } catch {
    return
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function useUserName() {
  return [useSyncExternalStore(subscribe, readName), saveName] as const
}
