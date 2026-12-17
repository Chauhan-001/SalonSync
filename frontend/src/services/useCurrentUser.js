import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from './api.js'

function useCurrentUser(fallbackUser) {
  const [user, setUser] = useState(fallbackUser || null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    if (fallbackUser) {
      return () => {
        active = false
      }
    }

    apiRequest('/api/auth/me')
      .then((result) => {
        if (active) setUser(result.user)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })

    return () => {
      active = false
    }
  }, [fallbackUser])

  return useMemo(() => ({ user, error }), [error, user])
}

export default useCurrentUser
