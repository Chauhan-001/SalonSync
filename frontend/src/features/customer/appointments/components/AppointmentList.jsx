import { Square } from 'lucide-react'
import AppointmentRow from '../../../../components/customer/AppointmentRow.jsx'

export default function AppointmentList({
  filteredAppointments,
  onView,
}) {
  return (
    <section className="appointments-list" aria-live="polite">
      {filteredAppointments.length > 0 ? (
        filteredAppointments.map((appointment) => (
          <AppointmentRow
            key={appointment.id}
            appointment={appointment}
            onView={() => onView(appointment)}
          />
        ))
      ) : (
        <div className="appointments-empty">
          <span aria-hidden="true"><Square size={24} /></span>
          <h2>No appointments here</h2>
          <p>Your appointments will appear in this section.</p>
        </div>
      )}
    </section>
  )
}
