import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import './Booking.css'
import ServiceDetailModal from '../components/ServiceDetailModal.jsx'
import { useApi } from '../../../hooks/useApi.js'
import { apiRequest } from '../../../services/api.js'
import {
  formatTime,
  generateTimeSlots,
  getMonthDays,
  loadAvailability,
  parseDateKey,
  toDateKey,
} from '../../availabilityData.js'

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
  const [selectedServiceIds, setSelectedServiceIds] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [detailService, setDetailService] = useState(null)
  const [monthOffset, setMonthOffset] = useState(0)
  const [error, setError] = useState('')

  const { data: salonData } = useApi(
    async () => {
      const result = await apiRequest(`/api/customer/salons/${salonId}`)
      return {
        ...result.salon,
        initial: result.salon.name.charAt(0),
        color: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
      }
    },
    [salonId]
  )

  const availability = loadAvailability()

  const services = useMemo(
    () =>
      salonData?.services?.map((service) => ({
        ...service,
        shortDescription: service.description,
        mediaColor: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
        mediaLabel: service.category.toUpperCase(),
        includes: [
          'Professional consultation',
          'Salon-quality treatment',
          'Finish and aftercare guidance',
        ],
      })) || [],
    [salonData],
  )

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
    () => getMonthDays(currentMonth.getFullYear(), currentMonth.getMonth()),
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
  const totalGST = useMemo(
    () => Math.round((totalPrice || 0) * 0.18 * 100) / 100,
    [totalPrice],
  )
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
  }, [])

  const changeMonth = useCallback((nextOffset) => {
    setMonthOffset(nextOffset)
    setSelectedDate('')
  }, [])

  const confirmBooking = useCallback(async () => {
    if (canConfirm) {
      try {
        await apiRequest('/api/customer/appointments', {
          method: 'POST',
          body: JSON.stringify({
            ownerId: salonData.ownerId,
            serviceIds: selectedServiceIds,
            date: selectedDate,
            time: selectedTime,
          }),
        })
        setError('')
      } catch (requestError) {
        setError(requestError.message)
      }
    }
  }, [canConfirm, salonData, selectedServiceIds, selectedDate, selectedTime])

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

  if (!salonData) return null

  return (
    <div className="booking-page">
      <Link className="booking-back" to="/customer/explore">
        <ArrowLeft size={16} /> Back to explore
      </Link>

      <section className="booking-salon">
        <div
          className="booking-salon__visual"
          style={{ background: salonData.color }}
          aria-hidden="true"
        >
          {salonData.initial}
        </div>
        {error && <p className="booking-error">{error}</p>}
        <div>
          <p className="customer-eyebrow">BOOK AN APPOINTMENT</p>
          <h1>{salonData.name}</h1>
          <p>{salonData.location} · ★ {salonData.rating}</p>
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
            <h2 className="booking-section__heading" id="choose-services-heading">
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
                )}
              )}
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
              <dd>{salonData.name}</dd>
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
              <dd>{selectedTime ? formatTime(selectedTime) : 'Choose a time'}</dd>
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
