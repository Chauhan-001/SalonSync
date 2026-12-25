import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import './Favorites.css'
import SalonCard from '../../../components/customer/SalonCard.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'

function CustomerFavorites() {
  const navigate = useNavigate()
  const [favorites, setFavorites] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/customer/favorites'),
      apiRequest('/api/customer/salons'),
    ])
      .then(([favoriteResult, salonResult]) => {
        if (!active) return
        const favoriteIds = favoriteResult.favorites.map(
          (favorite) => favorite.ownerId,
        )
        setFavorites(
          salonResult.salons.filter((salon) =>
            favoriteIds.includes(salon.ownerId),
          ),
        )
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

  async function removeFavorite(ownerId) {
    const nextOwnerIds = favorites
      .filter((salon) => salon.ownerId !== ownerId)
      .map((salon) => salon.ownerId)

    try {
      await apiRequest('/api/customer/favorites', {
        method: 'PUT',
        body: JSON.stringify({ ownerIds: nextOwnerIds }),
      })
      setFavorites((currentFavorites) =>
        currentFavorites.filter((salon) => salon.ownerId !== ownerId),
      )
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function openBooking(salon) {
    navigate(`/customer/book/${salon.slug || salon.ownerId}`)
  }

  return (
    <div className="favorites-page">
      <section className="favorites-heading">
        <p className="customer-eyebrow">YOUR SHORTLIST</p>
        <h1>Favorite salons</h1>
        <p>Keep the salons you love in one easy-to-find place.</p>
      </section>
      {error && <p className="favorites-error">{error}</p>}

      {isLoading ? (
        <LoadingState label="Loading favorite salons…" skeleton />
      ) : favorites.length > 0 ? (
        <section className="favorites-results" aria-live="polite">
          <div className="favorites-results__heading">
            <h2>{favorites.length} saved salons</h2>
            <Link to="/customer/explore">Explore more salons</Link>
          </div>

          <div className="favorites-grid">
            {favorites.map((salon) => (
              <div key={salon.ownerId}>
                <SalonCard
                  salon={{
                    ...salon,
                    initial: salon.name.charAt(0),
                    price: salon.services[0]
                      ? `From ₹${salon.services[0].price}`
                      : 'No services',
                    rating: salon.rating || '4.9',
                    color: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
                  }}
                  actionLabel="Book"
                  onAction={() => openBooking(salon)}
                />
                <button
                  className="favorites-remove"
                  type="button"
                  onClick={() => removeFavorite(salon.ownerId)}
                >
                  Remove favorite
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="favorites-empty" aria-live="polite">
          <span aria-hidden="true"><Heart size={32} /></span>
          <h2>No favorite salons yet</h2>
          <p>Explore salons and save the ones you would like to visit.</p>
          <Link to="/customer/explore">Explore salons</Link>
        </section>
      )}
    </div>
  )
}

export default CustomerFavorites
