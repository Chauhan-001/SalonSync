import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Diamond } from 'lucide-react'
import './Explore.css'
import { apiRequest } from '../../../services/api.js'
import SearchBar from './components/SearchBar.jsx'
import CategoryFilters from './components/CategoryFilters.jsx'
import SalonGrid from './components/SalonGrid.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'

const categories = ['All', 'Haircut', 'Facial', 'Spa', 'Makeup']

export default function CustomerExplore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawQuery = searchParams.get('query') || ''
  const query = useDeferredValue(rawQuery)
  const [category, setCategory] = useState('All')
  const [salons, setSalons] = useState([])
  const [favorites, setFavorites] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/customer/salons'),
      apiRequest('/api/customer/favorites'),
    ])
      .then(([salonResult, favoriteResult]) => {
        if (!active) return
        setSalons(salonResult.salons)
        setFavorites(favoriteResult.favorites)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const setQuery = useCallback((value) => {
    setSearchParams(value ? { query: value } : {})
  }, [setSearchParams])

  const favoriteIds = useMemo(
    () => new Set(favorites.map((favorite) => favorite.ownerId)),
    [favorites],
  )

  const filteredSalons = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return salons.filter((salon) => {
      const salonCategories = salon.services.map(
        (service) => service.category,
      )
      const matchesCategory =
        category === 'All' || salonCategories.includes(category)
      const matchesQuery =
        !normalizedQuery ||
        salon.name.toLowerCase().includes(normalizedQuery) ||
        salon.location.toLowerCase().includes(normalizedQuery) ||
          salonCategories.some((item) =>
          item.toLowerCase().includes(normalizedQuery),
        )

      return matchesCategory && matchesQuery
    })
  }, [category, query, salons])

  const clearFilters = useCallback(() => {
    setQuery('')
    setCategory('All')
  }, [setQuery])

  function openBooking(salon) {
    navigate(`/customer/book/${salon.slug || salon.ownerId}`)
  }

  const toggleFavorite = useCallback(async (salon) => {
    const isFavorite = favoriteIds.has(salon.ownerId)
    const nextOwnerIds = isFavorite
      ? favorites
          .filter((favorite) => favorite.ownerId !== salon.ownerId)
          .map((favorite) => favorite.ownerId)
      : [...favorites.map((favorite) => favorite.ownerId), salon.ownerId]

    try {
      await apiRequest('/api/customer/favorites', {
        method: 'PUT',
        body: JSON.stringify({ ownerIds: nextOwnerIds }),
      })
      setFavorites(
        nextOwnerIds.map((ownerId) => ({
          ownerId,
          name: ownerId === salon.ownerId ? salon.name : '',
        })),
      )
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [favorites, favoriteIds])

  return (
    <div className="explore-page">
      <section className="explore-heading">
        <p className="customer-eyebrow">DISCOVER YOUR NEXT SALON</p>
        <h1>Find a salon that feels right.</h1>
        <p>Search nearby salons and filter by the service you need.</p>
      </section>
      {error && <p className="explore-error">{error}</p>}

      <section className="explore-controls" aria-label="Salon filters">
        <SearchBar query={query} onSearchChange={setQuery} />
        <CategoryFilters
          categories={categories}
          category={category}
          setCategory={setCategory}
        />
      </section>

      <section className="explore-results" aria-live="polite">
        <div className="explore-results__heading">
          <div>
            <p className="customer-eyebrow">NEAR YOU</p>
            <h2>{filteredSalons.length} salons found</h2>
          </div>
          {(query || category !== 'All') && (
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        {isLoading ? (
          <LoadingState label="Loading salons…" skeleton />
        ) : filteredSalons.length > 0 ? (
          <SalonGrid
            filteredSalons={filteredSalons}
            favoriteIds={favoriteIds}
            onSalonAction={openBooking}
            onFavorite={toggleFavorite}
          />
        ) : (
          <div className="explore-empty">
            <span aria-hidden="true"><Diamond size={24} /></span>
            <h3>No salons found</h3>
            <p>Try another search or clear your current filters.</p>
            <button type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
