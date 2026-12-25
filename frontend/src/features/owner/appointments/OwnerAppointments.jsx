import { useCallback, useMemo, useState } from 'react'
import './OwnerAppointments.css'
import { useApi } from '../../../hooks/useApi.js'
import { apiRequest } from '../../../services/api.js'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import AppointmentTabs from './components/AppointmentTabs.jsx'
import AppointmentList from './components/AppointmentList.jsx'
import AddAppointmentModal from './components/AddAppointmentModal.jsx'
import AppointmentDetailModal from './components/AppointmentDetailModal.jsx'
import RescheduleModal from './components/RescheduleModal.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'

export default function OwnerAppointments() {
  const [activeTab, setActiveTab] = useState('upcoming')
  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [error, setError] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)
  const [rescheduling, setRescheduling] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')

  const { data: dashboardData, refetch: refetchAppointments, isLoading } = useApi(
    async () => {
      const [appointmentResult, serviceResult] = await Promise.all([
        apiRequest('/api/owner/appointments'),
        apiRequest('/api/owner/services'),
      ])
      return {
        appointments: appointmentResult.appointments,
        services: serviceResult.services,
      }
    }
  )

  const appointments = useMemo(() => dashboardData?.appointments || [], [
    dashboardData,
  ])
  const services = useMemo(() => dashboardData?.services || [], [
    dashboardData,
  ])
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
      setSelectedAppointment(null)
      setError('')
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

  return (
    <div className="owner-appointments-page">
      {isLoading && !dashboardData ? (
        <LoadingState label="Loading appointments…" skeleton />
      ) : (
        <>
          {isLoading && (
            <LoadingState label="Refreshing appointments…" compact />
          )}
          <OwnerPageHeading
            eyebrow="BOOKING MANAGEMENT"
            title="Appointments"
            description="Review today's schedule and your booking history."
            actionLabel="New appointment"
            onAction={() => setShowAddAppointment(true)}
          />
          {error && <p className="owner-appointments-error">{error}</p>}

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

          <AddAppointmentModal
            showAddAppointment={showAddAppointment}
            setShowAddAppointment={setShowAddAppointment}
            services={services}
            error={error}
            addAppointment={addAppointment}
          />

          <AppointmentDetailModal
            selectedAppointment={selectedAppointment}
            isCancelling={isCancelling}
            onClose={() => setSelectedAppointment(null)}
            onCancel={cancelAppointment}
            onOpenReschedule={openReschedule}
            onMarkCompleted={() => updateStatus('Completed')}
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
