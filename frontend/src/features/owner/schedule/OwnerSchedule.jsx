import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarDays, X } from 'lucide-react'
import './OwnerSchedule.css'
import '../settings/OwnerSettings.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import {
  defaultAvailability,
  generateTimeSlots,
  getMonthDays,
} from '../../availabilityData.js'
import { apiRequest } from '../../../services/api.js'
import { useApi } from '../../../hooks/useApi.js'

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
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
  const [monthOffset, setMonthOffset] = useState(0)
  const [timeSlotDraft, setTimeSlotDraft] = useState('')
  const [availability, setAvailability] = useState(defaultAvailability)
  const [openDays, setOpenDays] = useState(defaultAvailability.openDays)
  const [closedDates, setClosedDates] = useState(defaultAvailability.closedDates)
  const [timeSlots, setTimeSlots] = useState(defaultAvailability.timeSlots)
  const [blockedTimesText, setBlockedTimesText] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)

  const {
    data: appointmentsData,
    isLoading: appointmentsLoading,
    error: appointmentsError,
    refetch: refetchAppointments,
  } = useApi(
    async () => {
      const result = await apiRequest('/api/owner/appointments')
      return result.appointments || []
    }
  )
  const appointments = useMemo(
    () => appointmentsData || [],
    [appointmentsData]
  )

  useEffect(() => {
    let active = true
    apiRequest('/api/owner/settings')
      .then((result) => {
        if (!active || !result.settings) return
        const next = { ...defaultAvailability, ...result.settings }
        setAvailability(next)
        setOpenDays(next.openDays || [])
        setClosedDates(next.closedDates || [])
        setTimeSlots(next.timeSlots || [])
        setBlockedTimesText((next.blockedTimes || []).join(', '))
      })
      .catch((requestError) => {
        if (active) setSaveError(requestError.message)
      })
    return () => {
      active = false
    }
  }, [])

  const weekStart = useMemo(() => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return addDays(start, weekOffset * 7)
  }, [weekOffset])

  const weekDaysList = useMemo(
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

  const blockedTimes = useMemo(
    () =>
      blockedTimesText
        .split(',')
        .map((time) => time.trim())
        .filter(Boolean),
    [blockedTimesText]
  )

  const currentMonth = useMemo(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth() + monthOffset, 1)
  }, [monthOffset])

  const monthDays = useMemo(
    () => getMonthDays(currentMonth.getFullYear(), currentMonth.getMonth()),
    [currentMonth]
  )

  const selectedDayIsOff =
    closedDates.includes(selectedDate) ||
    !openDays.includes(weekdayFormatter.format(parseDateKey(selectedDate)))

  const previewSlots = useMemo(() => {
    if (selectedDayIsOff) return []
    return generateTimeSlots({
      ...availability,
      timeSlots,
      blockedTimes,
    })
  }, [availability, blockedTimes, selectedDayIsOff, timeSlots])

  const changeWeek = useCallback((offset) => {
    setWeekOffset(offset)
    setSelectedDate(toDateKey(addDays(new Date(), offset * 7)))
  }, [])

  const goToday = useCallback(() => {
    setWeekOffset(0)
    setSelectedDate(todayKey)
  }, [todayKey])

  const toggleOpenDay = useCallback((day) => {
    setOpenDays((currentDays) =>
      currentDays.includes(day)
        ? currentDays.filter((item) => item !== day)
        : [...currentDays, day]
    )
  }, [])

  const toggleClosedDate = useCallback((dateKey) => {
    setClosedDates((currentDates) =>
      currentDates.includes(dateKey)
        ? currentDates.filter((date) => date !== dateKey)
        : [...currentDates, dateKey]
    )
  }, [])

  const addTimeSlot = useCallback(() => {
    if (!timeSlotDraft || timeSlots.includes(timeSlotDraft)) return
    setTimeSlots((currentSlots) => [...currentSlots, timeSlotDraft].sort())
    setTimeSlotDraft('')
  }, [timeSlotDraft, timeSlots])

  const toggleSelectedDayOff = useCallback(() => {
    const dayName = weekdayFormatter.format(parseDateKey(selectedDate))
    if (!openDays.includes(dayName)) {
      setOpenDays((currentDays) => [...currentDays, dayName])
      setClosedDates((currentDates) =>
        currentDates.filter((date) => date !== selectedDate)
      )
      return
    }
    toggleClosedDate(selectedDate)
  }, [openDays, selectedDate, toggleClosedDate])

  const saveAvailability = async (event) => {
    event.preventDefault()
    if (!availability.openingTime || !availability.closingTime) {
      setSaveError('Opening and closing times are required.')
      return
    }
    if (availability.closingTime <= availability.openingTime) {
      setSaveError('Closing time must be after opening time.')
      return
    }

    setIsSaving(true)
    setSaveError('')
    setSaved(false)
    try {
      const result = await apiRequest('/api/owner/settings', {
        method: 'PUT',
        body: JSON.stringify({
          openingTime: availability.openingTime,
          closingTime: availability.closingTime,
          slotInterval: Number(availability.slotInterval),
          openDays,
          closedDates,
          timeSlots,
          blockedTimes,
        }),
      })
      const next = { ...defaultAvailability, ...result.settings }
      setAvailability(next)
      setOpenDays(next.openDays || [])
      setClosedDates(next.closedDates || [])
      setTimeSlots(next.timeSlots || [])
      setBlockedTimesText((next.blockedTimes || []).join(', '))
      setSaved(true)
    } catch (requestError) {
      setSaveError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="owner-schedule-page">
      <OwnerPageHeading
        eyebrow="SCHEDULE & AVAILABILITY"
        title="Schedule"
        description="Manage your hours, days off, time slots, and daily bookings."
        actionLabel="All appointments"
        onAction={() => navigate('/owner/appointments')}
      />

      {(appointmentsError || saveError) && (
        <p className="owner-schedule-error">{appointmentsError || saveError}</p>
      )}
      {appointmentsLoading && appointments.length > 0 && (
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
          <button type="button" className="owner-schedule-refresh" onClick={refetchAppointments}>
            Refresh
          </button>
        </div>

        <div className="owner-schedule-days">
          {weekDaysList.map((date) => {
            const dateKey = toDateKey(date)
            const count = (appointmentsByDate.get(dateKey) || []).length
            const isOff =
              closedDates.includes(dateKey) ||
              !openDays.includes(weekdayFormatter.format(date))
            return (
              <button
                key={dateKey}
                type="button"
                className={[
                  'owner-schedule-day',
                  selectedDate === dateKey ? 'owner-schedule-day--selected' : '',
                  dateKey === todayKey ? 'owner-schedule-day--today' : '',
                  isOff ? 'owner-schedule-day--off' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-pressed={selectedDate === dateKey}
                onClick={() => setSelectedDate(dateKey)}
              >
                <small>{weekdayFormatter.format(date)}</small>
                <strong>{date.getDate()}</strong>
                <span>{isOff ? 'Day off' : count > 0 ? `${count} booked` : 'Open'}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="owner-schedule-day-view" aria-live="polite">
        <div className="owner-schedule-day-view__heading">
          <div>
            <h2>{dayFormatter.format(parseDateKey(selectedDate))}</h2>
            <span>
              {selectedDayIsOff
                ? 'Day off'
                : `${previewSlots.length} available slots · ${dayAppointments.length} appointments`}
            </span>
          </div>
          <button
            type="button"
            className={`owner-schedule-day-toggle${selectedDayIsOff ? ' owner-schedule-day-toggle--off' : ''}`}
            onClick={toggleSelectedDayOff}
          >
            {selectedDayIsOff ? 'Open this day' : 'Mark as day off'}
          </button>
        </div>

        {appointmentsLoading && appointments.length === 0 ? (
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
            <p>
              {selectedDayIsOff
                ? 'This day is marked as a day off.'
                : 'This day is open. View all appointments to add a new booking.'}
            </p>
            <Link to="/owner/appointments">Go to appointments</Link>
          </div>
        )}
      </section>

      <form className="owner-settings-form owner-schedule-availability" onSubmit={saveAvailability}>
        <section className="owner-settings-card">
          <h2>Opening hours &amp; time slots</h2>
          <div className="owner-settings-card__grid">
            <div className="owner-modal__field">
              <label htmlFor="schedule-open">Opening time</label>
              <input
                id="schedule-open"
                type="time"
                value={availability.openingTime}
                onChange={(event) =>
                  setAvailability((current) => ({
                    ...current,
                    openingTime: event.target.value,
                  }))
                }
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="schedule-close">Closing time</label>
              <input
                id="schedule-close"
                type="time"
                value={availability.closingTime}
                onChange={(event) =>
                  setAvailability((current) => ({
                    ...current,
                    closingTime: event.target.value,
                  }))
                }
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="schedule-slot-interval">Slot interval</label>
              <select
                id="schedule-slot-interval"
                value={availability.slotInterval}
                onChange={(event) =>
                  setAvailability((current) => ({
                    ...current,
                    slotInterval: Number(event.target.value),
                  }))
                }
              >
                <option value="30">30 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>
            <div className="owner-modal__field">
              <label htmlFor="schedule-blocked-times">
                Blocked times (HH:mm, comma separated)
              </label>
              <input
                id="schedule-blocked-times"
                value={blockedTimesText}
                onChange={(event) => setBlockedTimesText(event.target.value)}
                placeholder="12:00, 15:00"
              />
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <span className="owner-settings-card__label">Open days</span>
              <div className="owner-settings-days">
                {weekDays.map((day) => (
                  <label key={day}>
                    <input
                      type="checkbox"
                      checked={openDays.includes(day)}
                      onChange={() => toggleOpenDay(day)}
                    />
                    {day}
                  </label>
                ))}
              </div>
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <span className="owner-settings-card__label">Days off (closed dates)</span>
              <div className="owner-settings-calendar__toolbar">
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={monthOffset === 0}
                  onClick={() => setMonthOffset((offset) => offset - 1)}
                >
                  <ArrowLeft size={16} />
                </button>
                <strong>{monthFormatter.format(currentMonth)}</strong>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={monthOffset === 11}
                  onClick={() => setMonthOffset((offset) => offset + 1)}
                >
                  <ArrowRight size={16} />
                </button>
              </div>
              <div className="owner-settings-calendar">
                {monthDays.map((date, index) => {
                  if (!date) return <span key={`blank-${index}`} />
                  const dateKey = toDateKey(date)
                  const isClosed = closedDates.includes(dateKey)
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      className={
                        isClosed ? 'owner-settings-calendar__date--closed' : ''
                      }
                      aria-pressed={isClosed}
                      onClick={() => toggleClosedDate(dateKey)}
                    >
                      {date.getDate()}
                    </button>
                  )
                })}
              </div>
              <small className="owner-settings-calendar__hint">
                Click dates to mark days off. Customers cannot book on closed dates.
              </small>
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <span className="owner-settings-card__label">Available time slots</span>
              <div className="owner-settings-time-slots">
                <input
                  type="time"
                  value={timeSlotDraft}
                  onChange={(event) => setTimeSlotDraft(event.target.value)}
                  aria-label="New time slot"
                />
                <button type="button" onClick={addTimeSlot}>
                  Add slot
                </button>
              </div>
              <div className="owner-settings-time-slots__list">
                {timeSlots.map((time) => (
                  <span key={time}>
                    {time}
                    <button
                      type="button"
                      aria-label={`Remove ${time} slot`}
                      onClick={() =>
                        setTimeSlots((currentSlots) =>
                          currentSlots.filter((slot) => slot !== time)
                        )
                      }
                    >
                      <X size={16} />
                    </button>
                  </span>
                ))}
              </div>
              {timeSlots.length === 0 && (
                <small className="owner-settings-calendar__hint">
                  No custom slots added. Slots are generated from your opening hours and interval.
                </small>
              )}
              {!selectedDayIsOff && previewSlots.length > 0 && (
                <div className="owner-schedule-preview">
                  <small className="owner-settings-card__label">
                    Slots for {dayFormatter.format(parseDateKey(selectedDate))}
                  </small>
                  <div className="owner-schedule-preview__list">
                    {previewSlots.map((time) => (
                      <span key={time}>{formatTime(time)}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="owner-settings-form__actions">
          <button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save schedule'}
          </button>
          <span role="status" aria-live="polite">
            {saved ? 'Schedule saved. Available slots are updated for customers.' : ''}
          </span>
        </div>
      </form>
    </div>
  )
}

export default OwnerSchedule
