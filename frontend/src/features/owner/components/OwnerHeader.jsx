import { memo, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { apiRequest } from '../../../services/api.js'
import { useOwnerNotifications } from '../ownerNotificationContext.js'

function OwnerHeader({ user }) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [notificationData, setNotificationData] = useState({
    upcoming: 0,
    activeServices: 0,
  })
  const [notificationError, setNotificationError] = useState('')
  const { refreshKey } = useOwnerNotifications()
  const displayName = user?.name || 'Salon Owner'
  const firstName = displayName.split(' ')[0]
  const active = useRef(true)
  const intervalId = useRef(null)

  useEffect(() => {
    async function loadNotifications() {
      try {
        const dashboard = await apiRequest('/api/owner/dashboard')
        if (active.current) {
          setNotificationError('')
          setNotificationData({
            upcoming: dashboard.stats.todayBookings,
            activeServices: dashboard.stats.activeServices,
          })
        }
      } catch {
        if (active.current) {
          setNotificationError('Notifications could not be refreshed.')
          setNotificationData({ upcoming: 0, activeServices: 0 })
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
  }, [refreshKey])

  return (
    <header className="owner-header">
      <Link className="owner-header__brand" to="/owner" aria-label="SalonSync owner home">
        <img className="owner-header__brand-logo" src="/favicon.svg" alt="" aria-hidden="true" />
        <strong>SalonSync</strong>
        <small>Owner Studio</small>
      </Link>

      <div
        className="owner-header__center"
        onMouseLeave={() => setShowNotifications(false)}
      >
        <button
          type="button"
          aria-label="Notifications"
          aria-expanded={showNotifications}
          onClick={() => setShowNotifications((visible) => !visible)}
        >
          <span aria-hidden="true"><Bell size={18} /></span>
          {(notificationData.upcoming > 0 ||
            notificationData.activeServices > 0) && <i />}
        </button>
        {showNotifications && (
          <div className="owner-header__notifications" role="status">
            <strong>Notifications</strong>
            {notificationError && <span>{notificationError}</span>}
            <span>
              {notificationData.upcoming} appointment{notificationData.upcoming === 1 ? '' : 's'} today
            </span>
            <span>{notificationData.activeServices} active service{notificationData.activeServices === 1 ? '' : 's'}</span>
          </div>
        )}
      </div>

      <div className="owner-header__profile-wrap">
        <Link
          className="owner-header__profile-link"
          to="/owner/profile"
          state={{ user }}
          aria-label="Open owner profile"
        >
          <div className="owner-header__avatar" aria-hidden="true">
            {firstName.charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{firstName}</strong>
            <small>Salon Owner</small>
          </div>
        </Link>
      </div>
    </header>
  )
}

export default memo(OwnerHeader)
