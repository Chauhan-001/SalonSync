import { useEffect } from 'react'
import './BookingSuccess.css'

export default function BookingSuccess({
  salonName,
  services,
  date,
  time,
  onClose,
}) {
  // Auto-navigate to appointments after the confirmation animation settles
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 2500)
    return () => clearTimeout(timer)
  }, [onClose])

  const dateString = date ? date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : ''

  return (
    <div className="booking-success-modal">
      <div className="booking-success-card">
        <div className="confirmation-icon">
          <svg className="checkmark-circle" width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="36" stroke="#2e7d32" strokeWidth="3" fill="none" />
            <path
              d="M28 47 L37 56 L54 30"
              stroke="#2e7d32"
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h2 className="confirmation-title">Appointment confirmed!</h2>
        <p className="confirmation-message">
          Your appointment at{' '}
          <strong>{salonName}</strong> has been confirmed.
        </p>

        <div className="confirmation-details">
          <div className="confirmation-detail">
            <span className="confirmation-label">Salon</span>
            <span className="confirmation-value">{salonName}</span>
          </div>
          <div className="confirmation-detail">
            <span className="confirmation-label">Services</span>
            <span className="confirmation-value">
              {selectedServiceNames(services)}
            </span>
          </div>
          <div className="confirmation-detail">
            <span className="confirmation-label">Date</span>
            <span className="confirmation-value">{dateString}</span>
          </div>
          <div className="confirmation-detail">
            <span className="confirmation-label">Time</span>
            <span className="confirmation-value">{time}</span>
          </div>
        </div>

        <button className="confirmation-button" type="button" onClick={onClose}>
          View appointments
        </button>
      </div>
    </div>
  )
}

function selectedServiceNames(services) {
  if (!services || services.length === 0) return '—'
  return services.map((s) => s.name).join(', ')
}
