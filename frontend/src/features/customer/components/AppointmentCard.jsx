import { memo } from 'react'

function AppointmentCard({ appointment, onView }) {
  return (
    <article className="appointment-card">
      <div className="appointment-card__date">
        <strong>{appointment.day}</strong>
        <span>{appointment.month}</span>
      </div>
      <div className="appointment-card__details">
        <span className="appointment-card__type">{appointment.type}</span>
        <h3>{appointment.salon}</h3>
        <p>{appointment.service} · {appointment.time}</p>
      </div>
      <button className="appointment-card__action" type="button" onClick={onView}>
        View
      </button>
    </article>
  )
}

export default memo(AppointmentCard)
