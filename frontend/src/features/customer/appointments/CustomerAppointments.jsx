import { useCallback, useMemo, useState } from 'react'
import { useApi } from '../../../hooks/useApi.js'
import { apiRequest } from '../../../services/api.js'
import { formatTime } from '../../availabilityData.js'
import './Appointments.css'
import AppointmentTabs from './components/AppointmentTabs.jsx'
import AppointmentList from './components/AppointmentList.jsx'
import AppointmentDetailModal from './components/AppointmentDetailModal.jsx'
import RescheduleModal from './components/RescheduleModal.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'

export default function CustomerAppointments() {
  const [activeTab, setActiveTab] = useState('upcoming')
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [error, setError] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)
  const [rescheduling, setRescheduling] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')

  const { data: appointmentsData, refetch: refetchAppointments, isLoading } = useApi(
    async () => {
      const result = await apiRequest('/api/customer/appointments')
      return result.appointments.map((appointment) => ({
        ...appointment,
        time: formatTime(appointment.time),
      }))
    }
  )

  const appointments = useMemo(() => appointmentsData || [], [appointmentsData])

  const filteredAppointments = appointments.filter(
    (appointment) => appointment.type === activeTab,
  )
  const upcomingCount = appointments.filter(
    (item) => item.type === 'upcoming',
  ).length
  const pastCount = appointments.filter(
    (item) => item.type === 'past',
  ).length

  const cancelAppointment = useCallback(async () => {
    if (!selectedAppointment || isCancelling) return

    setIsCancelling(true)
    try {
      await apiRequest(
        `/api/customer/appointments/${selectedAppointment.id}/cancel`,
        { method: 'PATCH' },
      )
      // Close modal immediately after cancel request succeeds
      setSelectedAppointment(null)
      setError('')
      // Refetch in background
      await refetchAppointments()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsCancelling(false)
    }
  }, [selectedAppointment, isCancelling, refetchAppointments])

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
      await refetchAppointments()
      closeReschedule()
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [rescheduling, rescheduleDate, rescheduleTime, closeReschedule, refetchAppointments])

  return (
    <div className="appointments-page">
      {isLoading && !appointmentsData ? (
        <LoadingState label="Loading appointments…" skeleton />
      ) : (
        <>
          {isLoading && <LoadingState label="Refreshing appointments…" compact />}
          <section className="appointments-heading">
            <p className="customer-eyebrow">YOUR SCHEDULE</p>
            <h1>Appointments</h1>
            <p>Keep track of your upcoming visits and past experiences.</p>
          </section>
          {error && <p className="appointments-error">{error}</p>}

          <AppointmentTabs
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            upcomingCount={upcomingCount}
            pastCount={pastCount}
          />

          <AppointmentList
            filteredAppointments={filteredAppointments}
            onView={setSelectedAppointment}
          />

          <AppointmentDetailModal
            selectedAppointment={selectedAppointment}
            isCancelling={isCancelling}
            onClose={() => setSelectedAppointment(null)}
            onCancel={cancelAppointment}
            onOpenReschedule={openReschedule}
          />

          <RescheduleModal
            rescheduling={rescheduling}
            rescheduleDate={rescheduleDate}
            rescheduleTime={rescheduleTime}
            onClose={closeReschedule}
            onSubmit={submitReschedule}
            onDateChange={setRescheduleDate}
            onTimeChange={setRescheduleTime}
          />
        </>
      )}
    </div>
  )
}
