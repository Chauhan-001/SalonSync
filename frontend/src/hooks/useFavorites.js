import { useCallback } from 'react'
import useLocalStorage from './useLocalStorage.js'
import { initialFavorites } from '../features/customer/data/favoritesData.js'

const FAVORITES_KEY = 'salonsync-favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useLocalStorage(
    FAVORITES_KEY,
    initialFavorites,
  )

  const resetToDefaults = useCallback(() => {
    setFavorites(initialFavorites)
  }, [setFavorites])

  return { favorites, setFavorites, resetToDefaults }
}
