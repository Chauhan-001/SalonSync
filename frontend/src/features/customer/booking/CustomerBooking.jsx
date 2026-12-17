import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import './Booking.css'
import ServiceDetailModal from '../components/ServiceDetailModal.jsx'
import { useAvailability } from '../../../hooks/useAvailability.js'
import {
  defaultAvailability,
  formatTime,
  generateTimeSlots,
  getMonthDays,
  parseDateKey,
  toDateKey,
} from '../../availabilityData.js'
import { apiRequest } from '../../../services/api.js'

const weekDayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
})
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

function CustomerBooking() {
  const { salonId } = useParams()
  const [salon, setSalon] = useState(null)
  const [services, setServices] = useState([])
  const [selectedServiceIds, setSelectedServiceIds] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [detailService, setDetailService] = useState(null)
  const { availability, setAvailability } = useAvailability()
  const [monthOffset, setMonthOffset] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest(`/api/customer/salons/${salonId}`)
      .then((result) => {
        if (!active) return
        setSalon({
          ...result.salon,
          initial: result.salon.name.charAt(0),
          color: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
        })
        setServices(
          result.salon.services.map((service) => ({
            ...service,
            shortDescription: service.description,
            mediaColor:
              'linear-gradient(145deg, #d7bdc3, #8f6674)',
            mediaLabel: service.category.toUpperCase(),
            includes: [
              'Professional consultation',
              'Salon-quality treatment',
              'Finish and aftercare guidance',
            ],
          })),
        )
        setAvailability(result.salon.availability || defaultAvailability)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => {
      active = false
    }
  }, [salonId, setAvailability])

  const selectedServices = useMemo(
    () =>
      services.filter((item) => selectedServiceIds.includes(item.id)),
    [selectedServiceIds, services],
  )
  const date = selectedDate ? parseDateKey(selectedDate) : null
  const today = useMemo(() => new Date(), [])
  const todayKey = toDateKey(today)
  const currentMonth = useMemo(
    () =>
      new Date(
        today.getFullYear(),
        today.getMonth() + monthOffset,
        1,
      ),
    [monthOffset, today],
  )
  const calendarDays = useMemo(
    () =>
      getMonthDays(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
      ),
    [currentMonth],
  )
  const timeSlots = useMemo(
    () => generateTimeSlots(availability),
    [availability],
  )
  const bookedTimes = selectedDate
    ? availability.bookedTimesByDate?.[selectedDate] || []
    : []
  const totalPrice = useMemo(
    () =>
      selectedServices.reduce((total, item) => total + item.price, 0),
    [selectedServices],
  )
  const totalGST = useMemo(() => {
    return selectedServices.reduce((total, item) => {
      const gstRate = item.gstRate || 0
      const pricingMode = item.pricingMode || 'inclusive'
      if (gstRate === 0 || pricingMode === 'none') return 0
      if (pricingMode === 'inclusive') {
        return item.total - item.total / (1 + gstRate / 100)
      }
      return item.total * (gstRate / 100)
    }, 0)
  }, [selectedServices])
  const canConfirm = selectedServices.length > 0 && date && selectedTime

  const isDateAvailable = useCallback((calendarDate) => {
    const dateKey = toDateKey(calendarDate)
    const dayName = weekDayNames[calendarDate.getDay()]

    return (
      dateKey >= todayKey &&
      availability.openDays.includes(dayName) &&
      !availability.closedDates.includes(dateKey)
    )
  }, [availability, todayKey])

  const selectDate = useCallback((dateKey) => {
    setSelectedDate(dateKey)
    setSelectedTime('')
  }, [])

  const changeMonth = useCallback((nextOffset) => {
    setMonthOffset(nextOffset)
    setSelectedDate('')
    setSelectedTime('')
  }, [])

  const confirmBooking = useCallback(async () => {
    if (canConfirm) {
      try {
        await apiRequest('/api/customer/appointments', {
          method: 'POST',
          body: JSON.stringify({
            ownerId: salon.ownerId,
            serviceIds: selectedServiceIds,
            date: selectedDate,
            time: selectedTime,
          }),
        })
        setIsConfirmed(true)
        setError('')
      } catch (requestError) {
        setError(requestError.message)
      }
    }
  }, [canConfirm, salon, selectedServiceIds, selectedDate, selectedTime])

  const chooseService = useCallback((serviceId) => {
    setSelectedServiceIds((currentIds) =>
      currentIds.includes(serviceId)
        ? currentIds
        : [...currentIds, serviceId],
    )
    setDetailService(null)
  }, [])

  const toggleService = useCallback((serviceId) => {
    setSelectedServiceIds((currentIds) =>
      currentIds.includes(serviceId)
        ? currentIds.filter((id) => id !== serviceId)
        : [...currentIds, serviceId],
    )
  }, [])

  if (isConfirmed) {
    return (
      <div className="booking-confirmation">
        <span className="booking-confirmation__icon" aria-hidden="true">✓</span>
        <p className="customer-eyebrow">BOOKING REQUESTED</p>
        <h1>Your appointment is reserved.</h1>
        <p>
          {selectedServices.map((item) => item.name).join(', ')} at {salon.name} on{' '}
          {dateFormatter.format(date)} at {formatTime(selectedTime)}.
        </p>
        <Link to="/customer/appointments">View appointments</Link>
      </div>
    )
  }

  if (!salon) {
    return (
      <div className="booking-loading">
        {error || 'Loading salon availability…'}
      </div>
    )
  }

  return (
    <div className="booking-page">
        <Link className="booking-back" to="/customer/explore">
          <ArrowLeft size={16} /> Back to explore
        </Link>

      <section className="booking-salon">
        <div
          className="booking-salon__visual"
          style={{ background: salon.color }}
          aria-hidden="true"
        >
          {salon.initial}
        </div>
        {error && <p className="booking-error">{error}</p>}
        <div>
          <p className="customer-eyebrow">BOOK AN APPOINTMENT</p>
          <h1>{salon.name}</h1>
          <p>{salon.location} · ★ {salon.rating}</p>
        </div>
      </section>

      <div className="booking-layout">
        <div className="booking-steps">
          <section
            className="booking-section"
            aria-labelledby="choose-services-heading"
          >
            <h2 className="booking-section__heading" id="choose-services-heading">
              1. Choose your services
            </h2>
            <div className="booking-services">
              {services.map((item) => (
                <article
                  key={item.id}
                  className={`booking-service${selectedServiceIds.includes(item.id) ? ' booking-service--selected' : ''}`}
                >
                  <div
                    className="booking-service__visual"
                    style={{ background: item.mediaColor }}
                    aria-hidden="true"
                  >
                    <span>{item.mediaLabel}</span>
                  </div>

                  <div className="booking-service__content">
                    <div className="booking-service__heading">
                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.duration}</small>
                      </div>
                      <b>₹{item.price}</b>
                    </div>
                    <p>{item.shortDescription}</p>
                    <div className="booking-service__actions">
                      <label>
                        <input
                          type="checkbox"
                          name="service"
                          value={item.id}
                          checked={selectedServiceIds.includes(item.id)}
                          onChange={() => toggleService(item.id)}
                          aria-label={
                            selectedServiceIds.includes(item.id)
                              ? `Remove ${item.name}`
                              : `Add ${item.name}`
                          }
                        />
                        {selectedServiceIds.includes(item.id)
                          ? 'Added'
                          : 'Add service'}
                      </label>
                      <button type="button" onClick={() => setDetailService(item)}>
                        View details
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section
            className="booking-section"
            aria-labelledby="pick-date-heading"
          >
            <h2 className="booking-section__heading" id="pick-date-heading">
              2. Pick a date
            </h2>
            <div className="booking-calendar__toolbar">
              <button
                type="button"
                aria-label="Previous month"
                disabled={monthOffset === 0}
                onClick={() => changeMonth(monthOffset - 1)}
              >
                ←
              </button>
              <strong>{monthFormatter.format(currentMonth)}</strong>
              <button
                type="button"
                aria-label="Next month"
                disabled={monthOffset === 11}
                onClick={() => changeMonth(monthOffset + 1)}
              >
                →
              </button>
            </div>
            <div className="booking-calendar__weekdays" aria-hidden="true">
              {weekDayNames.map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className="booking-calendar">
              {calendarDays.map((calendarDate, index) => {
                if (!calendarDate) {
                  return <span key={`blank-${index}`} />
                }

                const dateKey = toDateKey(calendarDate)
                const available = isDateAvailable(calendarDate)

                return (
                  <button
                    key={dateKey}
                    type="button"
                    className={
                      selectedDate === dateKey
                        ? 'booking-calendar__date--selected'
                        : ''
                    }
                    aria-pressed={selectedDate === dateKey}
                    disabled={!available}
                    onClick={() => selectDate(dateKey)}
                  >
                    {calendarDate.getDate()}
                  </button>
                )
              })}
            </div>
          </section>

          <section
            className="booking-section"
            aria-labelledby="choose-time-heading"
          >
            <h2 className="booking-section__heading" id="choose-time-heading">
              3. Choose a time
            </h2>
            {timeSlots.length > 0 ? (
              <div className="booking-times">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    type="button"
                    className={selectedTime === time ? 'booking-time--selected' : ''}
                    aria-pressed={selectedTime === time}
                    disabled={bookedTimes.includes(time)}
                    onClick={() => setSelectedTime(time)}
                  >
                    {formatTime(time)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="booking-times__empty">
                No time slots are available for this schedule.
              </p>
            )}
          </section>
        </div>

        <aside className="booking-summary">
          <p className="customer-eyebrow">YOUR BOOKING</p>
          <h2>Appointment summary</h2>
          <dl>
            <div>
              <dt>Salon</dt>
              <dd>{salon.name}</dd>
            </div>
            <div>
              <dt>Services</dt>
              <dd>
                {selectedServices.length > 0
                  ? selectedServices.map((item) => item.name).join(', ')
                  : 'Choose your services'}
              </dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{date ? dateFormatter.format(date) : 'Choose a date'}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>
                {selectedTime ? formatTime(selectedTime) : 'Choose a time'}
              </dd>
            </div>
          </dl>
          <div className="booking-summary__total">
            <span>Total</span>
            <strong>{selectedServices.length > 0 ? `₹${totalPrice}` : '—'}</strong>
          </div>
          {totalGST > 0 && (
            <div className="booking-summary__total">
              <span>GST</span>
              <span>₹{totalGST.toFixed(2)}</span>
            </div>
          )}
          <button
            type="button"
            disabled={!canConfirm}
            onClick={confirmBooking}
          >
            Confirm appointment
          </button>
          <small>Select one or more services, a date, and a time to continue.</small>
        </aside>
      </div>

      {detailService && (
        <ServiceDetailModal
          key={detailService.id}
          service={detailService}
          isSelected={selectedServiceIds.includes(detailService.id)}
          onClose={() => setDetailService(null)}
          onChoose={() => chooseService(detailService.id)}
        />
      )}
    </div>
  )
}

export default CustomerBooking
