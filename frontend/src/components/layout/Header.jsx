import { memo, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, Search, Bell } from 'lucide-react'
import { apiRequest } from '../../services/api.js'

function Header({ user, onMenuToggle = () => {} }) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notificationData, setNotificationData] = useState({
    upcoming: 0,
    favorites: 0,
  })
  const [notificationError, setNotificationError] = useState('')
  const navigate = useNavigate()
  const active = useRef(true)
  const intervalId = useRef(null)
  const displayName = user?.name || 'SalonSync member'
  const firstName = displayName.split(' ')[0]

  useEffect(() => {
    async function loadNotifications() {
      try {
        const [appointments, favorites] = await Promise.all([
          apiRequest('/api/customer/appointments'),
          apiRequest('/api/customer/favorites'),
        ])

        if (active.current) {
          setNotificationError('')
          setNotificationData({
            upcoming: appointments.appointments.filter(
              (appointment) => appointment.type === 'upcoming',
            ).length,
            favorites: favorites.favorites.length,
          })
        }
      } catch {
        if (active.current) {
          setNotificationError('Notifications could not be refreshed.')
          setNotificationData({ upcoming: 0, favorites: 0 })
        }
      }
    }

    loadNotifications()
    intervalId.current = window.setInterval(loadNotifications, 30000)

    return () => {
      active.current = false
      if (intervalId.current) {
        window.clearInterval(intervalId.current)
      }
    }
  }, [])

  return (
    <header className="app-header">
      <Link className="app-header__brand" to="/customer" aria-label="SalonSync home">
        <img className="app-header__mark-img" src="/favicon.svg" alt="SalonSync logo" />
        <span>SalonSync</span>
      </Link>
      <button type="button" className="app-header__menu" aria-label="Menu" onClick={onMenuToggle}>
        <span aria-hidden="true"><Menu size={20} /></span>
      </button>

      <form
        className="app-header__search"
        onSubmit={(event) => {
          event.preventDefault()
          navigate(`/customer/explore?query=${encodeURIComponent(searchQuery.trim())}`)
        }}
      >
        <span aria-hidden="true"><Search size={16} /></span>
        <span className="sr-only">Search salons or services</span>
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search salons or services"
        />
      </form>

      <div
        className="app-header__profile"
        onMouseLeave={() => setShowNotifications(false)}
      >
        <button
          className="app-header__bell"
          type="button"
          aria-label="Notifications"
          aria-expanded={showNotifications}
          onClick={() => setShowNotifications((visible) => !visible)}
        >
          <Bell size={18} aria-hidden="true" />
          {(notificationData.upcoming > 0 ||
            notificationData.favorites > 0) && (
            <span className="app-header__dot" />
          )}
        </button>
        {showNotifications && (
          <div className="app-header__notifications" role="status">
            <strong>Notifications</strong>
            {notificationError && <span>{notificationError}</span>}
            <span>
              {notificationData.upcoming > 0
                ? `${notificationData.upcoming} upcoming appointment${notificationData.upcoming === 1 ? '' : 's'}`
                : 'No upcoming appointments'}
            </span>
            <span>
              {notificationData.favorites > 0
                ? `${notificationData.favorites} saved salon${notificationData.favorites === 1 ? '' : 's'}`
                : 'No saved salons yet'}
            </span>
          </div>
        )}
        <Link
          className="app-header__profile-link"
          to="/customer/profile"
          state={{ user }}
          aria-label="Open customer profile"
        >
          <div className="app-header__avatar" aria-hidden="true">
            {firstName.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{firstName}</strong>
            <small>Customer</small>
          </div>
        </Link>
      </div>
    </header>
  )
}

export default memo(Header)
