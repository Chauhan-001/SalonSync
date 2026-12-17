import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import './Profile.css'
import { apiRequest } from '../../services/api.js'
import useCurrentUser from '../../services/useCurrentUser.js'

function ProfilePage({ role }) {
  const location = useLocation()
  const navigate = useNavigate()
  const currentUser = useCurrentUser(location.state?.user)
  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const user = currentUser.user

  async function logout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' })
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteAccount() {
    if (!window.confirm('Are you sure? This will permanently delete your account and all associated data.')) return

    setIsDeleting(true)
    try {
      await apiRequest('/api/auth/me', { method: 'DELETE' })
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const isOwner = role === 'owner'
  const basePath = isOwner ? '/owner' : '/customer'
  const options = isOwner
    ? [
        { label: 'Appointments', detail: 'View and manage bookings', to: '/owner/appointments' },
        { label: 'Services', detail: 'Edit your salon services', to: '/owner/services' },
        { label: 'Settings', detail: 'Update salon availability', to: '/owner/settings' },
      ]
    : [
        { label: 'History', detail: 'View past and upcoming appointments', to: '/customer/appointments' },
        { label: 'Favorites', detail: 'Manage saved salons', to: '/customer/favorites' },
        { label: 'Explore', detail: 'Find another salon', to: '/customer/explore' },
        { label: 'Reviews', detail: 'Write and view salon reviews', to: '/customer/explore' },
      ]

  return (
    <main className="profile-page">
      <section className="profile-card">
        <Link className="profile-card__back" to={basePath}>
          ← Back to dashboard
        </Link>

        <div className="profile-card__identity">
          <div className="profile-card__avatar" aria-hidden="true">
            {(user?.name || 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <p>{isOwner ? 'SALON OWNER' : 'CUSTOMER ACCOUNT'}</p>
            <h1>{user?.name || 'SalonSync member'}</h1>
            <span>{user?.email || 'Loading account details…'}</span>
          </div>
        </div>

        {(error || currentUser.error) && (
          <p className="profile-card__error">
            {error || currentUser.error}
          </p>
        )}

        <div className="profile-card__options">
          {options.map((option) => (
            <Link key={option.label} to={option.to}>
              <span>
                <strong>{option.label}</strong>
                <small>{option.detail}</small>
              </span>
              <b aria-hidden="true"><ArrowRight size={16} /></b>
            </Link>
          ))}
        </div>

        <button className="profile-card__logout" type="button" onClick={logout}>
          Log out
        </button>
        <button
          className="profile-card__delete"
          type="button"
          onClick={deleteAccount}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting…' : 'Delete account'}
        </button>
      </section>
    </main>
  )
}

export default ProfilePage
