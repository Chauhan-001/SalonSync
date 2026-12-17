import { memo } from 'react'

function AppointmentRow({ appointment, onView }) {
  const statusClass = appointment.status.toLowerCase()

  return (
    <article className="appointment-row">
      <div className="appointment-row__date">
        <strong>{appointment.day}</strong>
        <span>{appointment.month}</span>
      </div>

      <div className="appointment-row__details">
        <div className="appointment-row__title">
          <h2>{appointment.salon}</h2>
          <span className={`appointment-status appointment-status--${statusClass}`}>
            {appointment.status}
          </span>
        </div>
        <p>{appointment.service}</p>
        <div className="appointment-row__meta">
          <span>{appointment.time}</span>
          <span>{appointment.location}</span>
        </div>
      </div>

      <button type="button" className="appointment-row__button" onClick={onView}>
        View details
      </button>
    </article>
  )
}

export default memo(AppointmentRow)
