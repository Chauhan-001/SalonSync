import OwnerAppointmentRow from '../../components/OwnerAppointmentRow.jsx'

export default function AppointmentList({
  filteredAppointments,
  onView,
}) {
  return (
    <section className="owner-appointments-list" aria-live="polite">
        {filteredAppointments.map((appointment) => (
          <OwnerAppointmentRow
            key={appointment.id}
            appointment={appointment}
            onView={() => onView(appointment)}
          />
        ))}
    </section>
  )
}
