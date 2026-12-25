import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react'
import './OwnerSchedule.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'
import { useApi } from '../../../hooks/useApi.js'

const weekdayFormatter = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
const dayFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
})

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addDays(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${period}`
}

function OwnerSchedule() {
  const navigate = useNavigate()
  const todayKey = toDateKey(new Date())
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedDate, setSelectedDate] = useState(todayKey)

  const { data: appointmentsData, isLoading, error, refetch } = useApi(
    async () => {
      const result = await apiRequest('/api/owner/appointments')
      return result.appointments || []
    }
  )
  const appointments = useMemo(() => appointmentsData || [], [appointmentsData])

  const weekStart = useMemo(() => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return addDays(start, weekOffset * 7)
  }, [weekOffset])

  const weekDays = useMemo(
    () => [...Array(7)].map((_, index) => addDays(weekStart, index)),
    [weekStart]
  )

  const appointmentsByDate = useMemo(() => {
    const grouped = new Map()
    appointments.forEach((appointment) => {
      if (!grouped.has(appointment.date)) grouped.set(appointment.date, [])
      grouped.get(appointment.date).push(appointment)
    })
    grouped.forEach((list) => list.sort((a, b) => a.time.localeCompare(b.time)))
    return grouped
  }, [appointments])

  const dayAppointments = appointmentsByDate.get(selectedDate) || []

  const changeWeek = useCallback((offset) => {
    setWeekOffset(offset)
    const nextStart = addDays(new Date(), offset * 7)
    setSelectedDate(toDateKey(nextStart))
  }, [])

  const goToday = useCallback(() => {
    setWeekOffset(0)
    setSelectedDate(todayKey)
  }, [todayKey])

  return (
    <div className="owner-schedule-page">
      <OwnerPageHeading
        eyebrow="WEEKLY SCHEDULE"
        title="Schedule"
        description="See your upcoming appointments day by day."
        actionLabel="All appointments"
        onAction={() => navigate('/owner/appointments')}
      />

      {error && <p className="owner-schedule-error">{error}</p>}
      {isLoading && appointments.length > 0 && (
        <LoadingState label="Refreshing schedule…" compact />
      )}

      <section className="owner-schedule-week" aria-label="Select a day">
        <div className="owner-schedule-week__toolbar">
          <button
            type="button"
            aria-label="Previous week"
            onClick={() => changeWeek(weekOffset - 1)}
          >
            <ArrowLeft size={15} />
          </button>
          <strong>{monthFormatter.format(weekStart)}</strong>
          <button
            type="button"
            aria-label="Next week"
            onClick={() => changeWeek(weekOffset + 1)}
          >
            <ArrowRight size={15} />
          </button>
          {weekOffset !== 0 && (
            <button type="button" className="owner-schedule-today" onClick={goToday}>
              Today
            </button>
          )}
          <button type="button" className="owner-schedule-refresh" onClick={refetch}>
            Refresh
          </button>
        </div>

        <div className="owner-schedule-days">
          {weekDays.map((date) => {
            const dateKey = toDateKey(date)
            const count = (appointmentsByDate.get(dateKey) || []).length
            return (
              <button
                key={dateKey}
                type="button"
                className={[
                  'owner-schedule-day',
                  selectedDate === dateKey ? 'owner-schedule-day--selected' : '',
                  dateKey === todayKey ? 'owner-schedule-day--today' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={selectedDate === dateKey}
                onClick={() => setSelectedDate(dateKey)}
              >
                <small>{weekdayFormatter.format(date)}</small>
                <strong>{date.getDate()}</strong>
                <span>{count > 0 ? `${count} booked` : 'Free'}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="owner-schedule-day-view" aria-live="polite">
        <div className="owner-schedule-day-view__heading">
          <h2>{dayFormatter.format(parseDateKey(selectedDate))}</h2>
          <span>{dayAppointments.length} appointments</span>
        </div>

        {isLoading && appointments.length === 0 ? (
          <LoadingState label="Loading schedule…" skeleton />
        ) : dayAppointments.length > 0 ? (
          <div className="owner-schedule-list">
            {dayAppointments.map((appointment) => (
              <article className="owner-schedule-item" key={appointment.id}>
                <div className="owner-schedule-item__time">
                  <strong>{formatTime(appointment.time)}</strong>
                </div>
                <div className="owner-schedule-item__details">
                  <strong>{appointment.customer}</strong>
                  <span>{appointment.service}</span>
                </div>
                <span className="owner-schedule-item__status">{appointment.status}</span>
                <strong className="owner-schedule-item__amount">₹{appointment.amount}</strong>
              </article>
            ))}
          </div>
        ) : (
          <div className="owner-schedule-empty">
            <span aria-hidden="true"><CalendarDays size={24} /></span>
            <h3>No appointments scheduled</h3>
            <p>This day is open. View all appointments or add a new booking.</p>
            <Link to="/owner/appointments">Go to appointments</Link>
          </div>
        )}
      </section>
    </div>
  )
}

export default OwnerSchedule
