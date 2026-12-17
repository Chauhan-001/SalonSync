import { useCallback, useSyncExternalStore } from 'react'

function useLocalStorage(key, initialValue) {
  const getSnapshot = useCallback(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : initialValue
    } catch {
      return initialValue
    }
  }, [key, initialValue])

  const subscribe = useCallback((callback) => {
    const handler = (event) => {
      if (event.key === key) {
        callback()
      }
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [key])

  const value = useSyncExternalStore(subscribe, getSnapshot, () =>
    getSnapshot(),
  )

  const setValue = useCallback(
    (nextValue) => {
      try {
        localStorage.setItem(key, JSON.stringify(nextValue))
        window.dispatchEvent(new StorageEvent('storage', { key }))
      } catch {
        // Silently ignore storage quota errors
      }
    },
    [key],
  )

  return [value, setValue]
}

export default useLocalStorage
