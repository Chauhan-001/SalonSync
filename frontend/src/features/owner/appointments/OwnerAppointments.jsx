import { useCallback, useMemo, useState } from 'react'
import './OwnerAppointments.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import OwnerModal from '../components/OwnerModal.jsx'
import { apiRequest } from '../../../services/api.js'
import { useApi } from '../../../hooks/useApi.js'

function OwnerAppointments() {
  const [activeTab, setActiveTab] = useState('upcoming')
  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [error, setError] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)
  const [rescheduling, setRescheduling] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')

  const { data: dashboardData, refetch: refetchAppointments } = useApi(
    async () => {
      const [appointmentResult, serviceResult] = await Promise.all([
        apiRequest('/api/owner/appointments'),
        apiRequest('/api/owner/services'),
      ])
      return {
        appointments: appointmentResult.appointments,
        services: serviceResult.services,
      }
    },
    []
  )

  const appointments = useMemo(() => dashboardData?.appointments || [], [
    dashboardData,
  ])
  const services = useMemo(() => dashboardData?.services || [], [dashboardData])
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

  const addAppointment = useCallback(async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const serviceId = form.get('service')

    // Client-side validation
    const customer = form.get('customer')
    const date = form.get('date')
    const time = form.get('time')
    if (!customer || !customer.trim()) {
      setError('Customer name is required.')
      return
    }
    if (!serviceId) {
      setError('Please select a service.')
      return
    }
    if (!date) {
      setError('Please select a date.')
      return
    }
    if (!time) {
      setError('Please select a time.')
      return
    }

    try {
      await apiRequest('/api/owner/appointments', {
        method: 'POST',
        body: JSON.stringify({
          customerName: form.get('customer'),
          serviceIds: [serviceId],
          date: form.get('date'),
          time: form.get('time'),
        }),
      })
      await refetchAppointments()
      setShowAddAppointment(false)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [refetchAppointments])

  const cancelAppointment = useCallback(async () => {
    if (!selectedAppointment || isCancelling) return

    setIsCancelling(true)
    try {
      await apiRequest(
        `/api/owner/appointments/${selectedAppointment.id}/cancel`,
        { method: 'PATCH' },
      )
      await refetchAppointments()
      setSelectedAppointment(null)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsCancelling(false)
    }
  }, [selectedAppointment, isCancelling, refetchAppointments])

  const updateStatus = useCallback(async (status) => {
    if (!selectedAppointment) return

    try {
      await apiRequest(
        `/api/owner/appointments/${selectedAppointment.id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        },
      )
      await refetchAppointments()
      setSelectedAppointment(null)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [selectedAppointment, refetchAppointments])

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
        `/api/owner/appointments/${rescheduling}/reschedule`,
        {
          method: 'PATCH',
          body: JSON.stringify({ date: rescheduleDate, time: rescheduleTime }),
        },
      )
      await refetchAppointments()
      closeReschedule()
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [rescheduling, rescheduleDate, rescheduleTime, closeReschedule, refetchAppointments])

  return (
    <div className="owner-appointments-page">
      <OwnerPageHeading
        eyebrow="BOOKING MANAGEMENT"
        title="Appointments"
        description="Review today's schedule and your booking history."
        actionLabel="New appointment"
        onAction={() => setShowAddAppointment(true)}
      />
      {error && <p className="owner-appointments-error">{error}</p>}

      <div className="owner-appointments-tabs" aria-label="Appointment filters">
        <button
          type="button"
          className={activeTab === 'upcoming' ? 'owner-tab--active' : ''}
          aria-pressed={activeTab === 'upcoming'}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming
          <span>{upcomingCount}</span>
        </button>
        <button
          type="button"
          className={activeTab === 'past' ? 'owner-tab--active' : ''}
          aria-pressed={activeTab === 'past'}
          onClick={() => setActiveTab('past')}
        >
          Past
          <span>{pastCount}</span>
        </button>
      </div>

      <section className="owner-appointments-list" aria-live="polite">
        {filteredAppointments.map((appointment) => (
          <article className="owner-booking-row" key={appointment.id}>
            <div className="owner-booking-row__time">
              <strong>{appointment.time}</strong>
              <span>{appointment.date}</span>
            </div>
            <div className="owner-booking-row__customer">
              <strong>{appointment.customer}</strong>
              <span>{appointment.service}</span>
            </div>
            <span
              className={`owner-booking-status owner-booking-status--${appointment.status.toLowerCase()}`}
            >
              {appointment.status}
            </span>
            <strong className="owner-booking-row__amount">
              {appointment.amount}
            </strong>
            <button
              type="button"
              className="owner-booking-row__view"
              onClick={() => setSelectedAppointment(appointment)}
            >
              View details
            </button>
          </article>
        ))}
      </section>

      {showAddAppointment && (
        <OwnerModal
          title="Create appointment"
          subtitle="Add a new booking to the salon schedule."
          onClose={() => setShowAddAppointment(false)}
        >
          <form className="owner-modal__form" onSubmit={addAppointment}>
            {error && <p className="owner-modal__error">{error}</p>}
            <div className="owner-modal__field">
              <label htmlFor="appointment-customer">Customer name</label>
              <input id="appointment-customer" name="customer" required />
              {error && error.startsWith('Customer name') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="appointment-service">Service</label>
              <select id="appointment-service" name="service" required>
                <option value="">Choose a service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
              {error && error.startsWith('Please select a service') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="appointment-date">Date</label>
              <input id="appointment-date" name="date" type="date" required />
              {error && error.startsWith('Please select a date') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="appointment-time">Time</label>
              <input id="appointment-time" name="time" type="time" required />
              {error && error.startsWith('Please select a time') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__actions">
              <button type="button" onClick={() => setShowAddAppointment(false)}>
                Cancel
              </button>
              <button type="submit">Create appointment</button>
            </div>
          </form>
        </OwnerModal>
      )}

      {selectedAppointment && (
        <OwnerModal
          title="Appointment details"
          subtitle="Complete booking information."
          onClose={() => setSelectedAppointment(null)}
        >
          <dl className="owner-modal__details">
            <div><dt>Customer</dt><dd>{selectedAppointment.customer}</dd></div>
            <div><dt>Service</dt><dd>{selectedAppointment.service}</dd></div>
            <div><dt>Date</dt><dd>{selectedAppointment.date}</dd></div>
            <div><dt>Time</dt><dd>{selectedAppointment.time}</dd></div>
            <div><dt>Status</dt><dd>{selectedAppointment.status}</dd></div>
            <div><dt>Amount</dt><dd>{selectedAppointment.amount}</dd></div>
          </dl>
          {selectedAppointment.status !== 'Cancelled' && (
            <div className="owner-modal__actions">
              <button
                className="owner-modal__cancel"
                type="button"
                disabled={isCancelling}
                onClick={cancelAppointment}
              >
                {isCancelling ? 'Cancelling…' : 'Cancel appointment'}
              </button>
              {selectedAppointment.status !== 'Completed' && (
                <button
                  type="button"
                  onClick={() => updateStatus('Completed')}
                  className="owner-modal__complete"
                >
                  Mark as Completed
                </button>
              )}
              <button
                type="button"
                onClick={openReschedule}
                className="owner-modal__reschedule"
              >
                Reschedule
              </button>
            </div>
          )}
        </OwnerModal>
      )}

      {rescheduling && (
        <OwnerModal
          title="Reschedule appointment"
          subtitle="Choose a new date and time."
          onClose={closeReschedule}
        >
          <form onSubmit={submitReschedule} className="owner-modal__reschedule-form">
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
            <div className="owner-modal__actions">
              <button type="button" onClick={closeReschedule}>
                Cancel
              </button>
              <button type="submit">
                Confirm reschedule
              </button>
            </div>
          </form>
        </OwnerModal>
      )}
    </div>
  )
}

export default OwnerAppointments
