import { memo } from 'react'

function OwnerAppointmentRow({ appointment, onView }) {
  const statusClass = appointment.status.toLowerCase()

  return (
    <article className="owner-appointment-row">
      <div className="owner-appointment-row__time">
        <strong>{appointment.time}</strong>
        <span>Today</span>
      </div>
      <div className="owner-appointment-row__customer">
        <strong>{appointment.customer}</strong>
        <span>{appointment.service}</span>
      </div>
      <span
        className={`owner-appointment-status owner-appointment-status--${statusClass}`}
      >
        {appointment.status}
      </span>
      <strong className="owner-appointment-row__amount">
        {appointment.amount}
      </strong>
      <button type="button" onClick={onView}>View</button>
    </article>
  )
}

export default memo(OwnerAppointmentRow)
