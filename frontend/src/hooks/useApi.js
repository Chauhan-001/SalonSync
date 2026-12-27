import { useEffect, useRef, useState } from 'react'

/**
 * useApi - API hook with automatic refetch support
 *
 * Runs apiFn on mount, tracks data / error / isLoading, and exposes
 * refetch() to re-run the request manually (e.g. after a mutation).
 * Safe to unmount mid-request - stale responses are ignored.
 */
export function useApi(apiFn) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const active = useRef(true)
  const apiFnRef = useRef(apiFn)

  // Keep apiFnRef updated with the latest apiFn (renders don't refetch)
  useEffect(() => {
    apiFnRef.current = apiFn
  }, [apiFn])

  const refetch = async (...args) => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await apiFnRef.current(...args)
      if (active.current) {
        setData(result)
      }
    } catch (requestError) {
      if (active.current) {
        setError(requestError)
      }
    } finally {
      if (active.current) {
        setIsLoading(false)
      }
    }
  }

  // Fetch on mount; cleanup marks inactive so late responses are ignored
  useEffect(() => {
    active.current = true
    apiFnRef.current().then(result => {
      if (active.current) {
        setData(result)
        setIsLoading(false)
      }
    }).catch(requestError => {
      if (active.current) {
        setError(requestError)
      }
    })
    return () => {
      active.current = false
    }
  }, [])

  return { data, error, isLoading, refetch }
}
