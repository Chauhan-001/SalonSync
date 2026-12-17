import { useCallback } from 'react'
import useLocalStorage from './useLocalStorage.js'
import { defaultAvailability } from '../features/availabilityData.js'

const AVAILABILITY_KEY = 'salonsync-availability'

export function useAvailability() {
  const [availability, setAvailability] = useLocalStorage(
    AVAILABILITY_KEY,
    defaultAvailability,
  )

  const resetToDefaults = useCallback(() => {
    setAvailability(defaultAvailability)
  }, [setAvailability])

  return { availability, setAvailability, resetToDefaults }
}
