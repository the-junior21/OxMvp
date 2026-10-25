
'use client'

import { useSyncExternalStore } from 'react'

const subscribe = (callback: () => void) => {
  window.addEventListener('storage', callback)
  window.addEventListener('isNarrowChange', callback)

  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener('isNarrowChange', callback)
  }
}

const getSnapshot = () => localStorage.getItem('isNarrow') === 'true'

const getServerSnapshot = () => false

export const useIsNarrow = () => {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )
}
