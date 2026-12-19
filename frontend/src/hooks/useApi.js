import { useEffect, useRef, useState } from 'react'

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
  }, [apiFn, immediate])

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
