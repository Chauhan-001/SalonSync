import { useEffect, useRef, useState } from 'react'

/**
 * Custom hook for API requests with loading/error states.
 * Automatically handles cleanup to prevent state updates on unmounted components.
 *
 * @param {Function} apiFn - Async function that returns a promise
 * @param {Object} options - Options object
 * @param {boolean} options.immediate - Whether to call immediately on mount (default: true)
 * @returns {Object} { data, error, isLoading, execute }
 */
export function useApi(apiFn, options = {}) {
  const { immediate = true } = options
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(immediate)
  const active = useRef(true)

  const execute = async (...args) => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await apiFn(...args)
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

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    active.current = true
    if (immediate) {
      apiFn().then(result => {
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
  }, [])

  return { data, error, isLoading, execute, refetch: execute }
}

/**
 * Custom hook for setInterval with automatic cleanup.
 *
 * @param {Function} callback - Function to execute
 * @param {number} delay - Delay in milliseconds
 * @param {boolean} options.immediate - Whether to call immediately on mount
 */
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
