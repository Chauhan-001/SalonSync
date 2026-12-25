import { useEffect, useRef, useState } from 'react'

// Module-level cache persists across component mounts/unmounts
const apiCache = new Map()

/**
 * useApi - API hook with request deduplication and refetch
 * Prevents duplicate calls when the same apiFn is passed on every render
 */
export function useApi(apiFn, options = {}) {
  const { immediate = true } = options
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(immediate)
  const active = useRef(true)
  const apiFnRef = useRef(apiFn)

  // Keep apiFnRef updated with the latest apiFn (runs after render)
  useEffect(() => {
    apiFnRef.current = apiFn
  }, [apiFn])

  const execute = async (...args) => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await apiFnRef.current(...args)
      if (active.current) {
        setData(result)
        setIsLoading(false)
      }
    } catch (requestError) {
      if (active.current) {
        setError(requestError)
        setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    active.current = true
    if (immediate) {
      apiFnRef.current().then(result => {
        if (active.current) {
          setData(result)
          setIsLoading(false)
        }
      }).catch(requestError => {
        if (active.current) {
          setError(requestError)
          setIsLoading(false)
        }
      })
    }
    return () => {
      active.current = false
    }
  }, [immediate])

  return { data, error, isLoading, execute, refetch: execute }
}

/**
 * useCachedApi - API hook with client-side caching
 *
 * Caches API responses by key so that when navigating away and back,
 * the cached data is shown immediately while refetching in background.
 * This prevents unnecessary re-renders and network requests.
 *
 * @param {Function} apiFn - Function that returns a promise
 * @param {string} cacheKey - Unique string key for caching (REQUIRED)
 * @param {Object} options - { immediate: boolean }
 * @returns {Object} { data, error, isLoading, execute, refetch }
 */
export function useCachedApi(apiFn, cacheKey, options = {}) {
  const { immediate = true } = options
  const apiFnRef = useRef(apiFn)
  const active = useRef(true)

  // Keep apiFnRef updated with the latest apiFn (runs after render)
  useEffect(() => {
    apiFnRef.current = apiFn
  }, [apiFn])

  // cacheKey is always a string, so cacheKeyValue is stable across renders
  const cacheKeyValue = cacheKey

  // Read from module-level cache during render
  const cachedData = apiCache.get(cacheKeyValue)

  // Initialize state from cache if available
  const [dataState, setDataState] = useState(() => ({
    key: cacheKeyValue,
    data: cachedData ? cachedData.data : null,
  }))
  const [errorState, setErrorState] = useState({ key: null, error: null })
  const [loadingState, setLoadingState] = useState({
    key: cacheKeyValue,
    value: immediate && !cachedData,
  })

  const execute = async (...args) => {
    setLoadingState({ key: cacheKeyValue, value: true })
    setErrorState({ key: cacheKeyValue, error: null })
    try {
      const result = await apiFnRef.current(...args)
      if (active.current) {
        setDataState({ key: cacheKeyValue, data: result })
        setLoadingState({ key: cacheKeyValue, value: false })
        apiCache.set(cacheKeyValue, result)
      }
      return result
    } catch (requestError) {
      if (active.current) {
        setErrorState({ key: cacheKeyValue, error: requestError })
        setLoadingState({ key: cacheKeyValue, value: false })
      }
      throw requestError
    }
  }

  useEffect(() => {
    active.current = true
    const cached = apiCache.get(cacheKeyValue)

    // Fetch fresh data in background
    if (immediate) {
      apiFnRef.current().then(result => {
        if (active.current) {
          setDataState({ key: cacheKeyValue, data: result })
          setLoadingState({ key: cacheKeyValue, value: false })
          apiCache.set(cacheKeyValue, result)
          setErrorState({ key: cacheKeyValue, error: null })
        }
      }).catch(requestError => {
        if (active.current) {
          // Only set error if we don't have cached data
          if (!cached) {
            setErrorState({ key: cacheKeyValue, error: requestError })
          }
          setLoadingState({ key: cacheKeyValue, value: false })
        }
      })
    }

    return () => {
      active.current = false
    }
  }, [immediate, cacheKeyValue])

  const data =
    dataState.key === cacheKeyValue
      ? dataState.data
      : cachedData
        ? cachedData.data
        : null
  const error = errorState.key === cacheKeyValue ? errorState.error : null
  const isLoading =
    loadingState.key === cacheKeyValue
      ? loadingState.value
      : immediate && !cachedData

  return { data, error, isLoading, execute, refetch: execute }
}

export function useInterval(callback, delay, options = {}) {
  const { immediate = false } = options
  const callbackRef = useRef(callback)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    if (delay === null || delay === undefined) return

    if (immediate) {
      callbackRef.current()
    }

    const id = setInterval(() => callbackRef.current(), delay)
    return () => clearInterval(id)
  }, [delay, immediate])
}
