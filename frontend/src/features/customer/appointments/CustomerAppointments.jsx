import { useCallback, useEffect, useMemo, useState } from 'react'
import { Square } from 'lucide-react'
import './Appointments.css'
import AppointmentRow from '../components/AppointmentRow.jsx'
import CustomerModal from '../components/CustomerModal.jsx'
import { apiRequest } from '../../../services/api.js'
import { formatTime } from '../../availabilityData.js'

function CustomerAppointments() {
  const [activeTab, setActiveTab] = useState('upcoming')
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [error, setError] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)
  const [rescheduling, setRescheduling] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')

  useEffect(() => {
    let active = true

    apiRequest('/api/customer/appointments')
      .then((result) => {
        if (!active) return
        setAppointments(
          result.appointments.map((appointment) => ({
            ...appointment,
            time: formatTime(appointment.time),
          })),
        )
      })
      .catch((requestError) => {
        if (!active) return
        setError(requestError.message)
      })

    return () => {
      active = false
    }
  }, [])

  const filteredAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) => appointment.type === activeTab,
      ),
    [activeTab, appointments],
  )
  const upcomingCount = useMemo(
    () =>
      appointments.filter((item) => item.type === 'upcoming').length,
    [appointments],
  )
  const pastCount = useMemo(
    () =>
      appointments.filter((item) => item.type === 'past').length,
    [appointments],
  )

  async function cancelAppointment() {
    if (!selectedAppointment || isCancelling) return

    setIsCancelling(true)
    try {
      await apiRequest(
        `/api/customer/appointments/${selectedAppointment.id}/cancel`,
        { method: 'PATCH' },
      )
      setAppointments((currentAppointments) =>
        currentAppointments.map((appointment) =>
          appointment.id === selectedAppointment.id
            ? { ...appointment, status: 'Cancelled' }
            : appointment,
        ),
      )
      setSelectedAppointment(null)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsCancelling(false)
    }
  }

  const openReschedule = useCallback(() => {
    if (!selectedAppointment) return
    setRescheduleDate(selectedAppointment.date || '')
    setRescheduleTime(selectedAppointment.time || '')
    setRescheduling(selectedAppointment.id)
  }, [selectedAppointment])

  const closeReschedule = useCallback(() => {
    setRescheduling(null)
    setRescheduleDate('')
    setRescheduleTime('')
  }, [])

  const submitReschedule = useCallback(async (event) => {
    event.preventDefault()
    if (!rescheduling || !rescheduleDate || !rescheduleTime) return

    try {
      await apiRequest(
        `/api/customer/appointments/${rescheduling}/reschedule`,
        {
          method: 'PATCH',
          body: JSON.stringify({ date: rescheduleDate, time: rescheduleTime }),
        },
      )
      setAppointments((currentAppointments) =>
        currentAppointments.map((appointment) =>
          appointment.id === rescheduling
            ? { ...appointment, date: rescheduleDate, time: rescheduleTime }
            : appointment,
        ),
      )
      closeReschedule()
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [rescheduling, rescheduleDate, rescheduleTime, closeReschedule])

  return (
    <div className="appointments-page">
      <section className="appointments-heading">
        <p className="customer-eyebrow">YOUR SCHEDULE</p>
        <h1>Appointments</h1>
        <p>Keep track of your upcoming visits and past experiences.</p>
      </section>
      {error && <p className="appointments-error">{error}</p>}

      <div className="appointments-tabs" aria-label="Appointment filters">
        <button
          type="button"
          className={activeTab === 'upcoming' ? 'appointments-tab--active' : ''}
          aria-pressed={activeTab === 'upcoming'}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming
          <span>{upcomingCount}</span>
        </button>
        <button
          type="button"
          className={activeTab === 'past' ? 'appointments-tab--active' : ''}
          aria-pressed={activeTab === 'past'}
          onClick={() => setActiveTab('past')}
        >
          Past
          <span>{pastCount}</span>
        </button>
      </div>

      <section className="appointments-list" aria-live="polite">
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((appointment) => (
            <AppointmentRow
              key={appointment.id}
              appointment={appointment}
              onView={() => setSelectedAppointment(appointment)}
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

      {selectedAppointment && (
        <CustomerModal
          title="Appointment details"
          subtitle="Booking details for your visit."
          onClose={() => setSelectedAppointment(null)}
        >
          <dl className="customer-modal__details">
            <div><dt>Salon</dt><dd>{selectedAppointment.salon}</dd></div>
            <div><dt>Service</dt><dd>{selectedAppointment.service}</dd></div>
            <div><dt>Date</dt><dd>{selectedAppointment.day} {selectedAppointment.month}</dd></div>
            <div><dt>Time</dt><dd>{selectedAppointment.time}</dd></div>
            <div><dt>Location</dt><dd>{selectedAppointment.location}</dd></div>
            <div><dt>Status</dt><dd>{selectedAppointment.status}</dd></div>
          </dl>
          {selectedAppointment.status !== 'Cancelled' && (
            <div className="customer-modal__actions">
              <button
                className="customer-modal__cancel"
                type="button"
                disabled={isCancelling}
                onClick={cancelAppointment}
              >
                {isCancelling ? 'Cancelling…' : 'Cancel appointment'}
              </button>
              <button
                type="button"
                onClick={openReschedule}
                className="customer-modal__reschedule"
              >
                Reschedule
              </button>
            </div>
          )}
        </CustomerModal>
      )}

      {rescheduling && (
        <CustomerModal
          title="Reschedule appointment"
          subtitle="Choose a new date and time."
          onClose={closeReschedule}
        >
          <form onSubmit={submitReschedule} className="customer-modal__reschedule-form">
            <div className="owner-modal__field">
              <label htmlFor="reschedule-date">New date</label>
              <input
                id="reschedule-date"
                type="date"
                value={rescheduleDate}
                onChange={(event) => setRescheduleDate(event.target.value)}
                required
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="reschedule-time">New time</label>
              <input
                id="reschedule-time"
                type="time"
                value={rescheduleTime}
                onChange={(event) => setRescheduleTime(event.target.value)}
                required
              />
            </div>
            <div className="customer-modal__actions">
              <button type="button" onClick={closeReschedule}>
                Cancel
              </button>
              <button type="submit">
                Confirm reschedule
              </button>
            </div>
          </form>
        </CustomerModal>
      )}
    </div>
  )
}

export default CustomerAppointments
