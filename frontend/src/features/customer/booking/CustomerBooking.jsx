import { useCallback, useMemo, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCachedApi } from '../../../hooks/useApi.js'
import { apiRequest } from '../../../services/api.js'
import './Booking.css'
import {
  defaultAvailability,
  formatTime,
  generateTimeSlots,
  getMonthDays,
  parseDateKey,
  toDateKey,
} from '../../availabilityData.js'
import ServiceDetailModal from '../../../components/customer/ServiceDetailModal.jsx'
import BookingHeader from './components/BookingHeader.jsx'
import ServiceSelection from './components/ServiceSelection.jsx'
import CalendarSection from './components/CalendarSection.jsx'
import TimeSelection from './components/TimeSelection.jsx'
import BookingSummary from './components/BookingSummary.jsx'
import BookingSuccess from './components/BookingSuccess.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'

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

export default function CustomerBooking() {
  const { salonId } = useParams()
  const [selectedServiceIds, setSelectedServiceIds] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [detailService, setDetailService] = useState(null)
  const [monthOffset, setMonthOffset] = useState(0)
  const [bookingError, setBookingError] = useState('')
  const [isConfirming, setIsConfirming] = useState(false)
  const [bookingConfirmed, setBookingConfirmed] = useState(false)
  const navigate = useNavigate()

  const { data: salonData, error: salonError, isLoading: salonLoading, refetch } = useCachedApi(
    async () => {
      const result = await apiRequest(
        `/api/customer/salons/${encodeURIComponent(salonId)}`
      )
      const salon = result.salon
      return {
        ...salon,
        initial: salon.name.charAt(0),
        color: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
        rating: salon.rating || '4.9',
      }
    },
    `salon-${salonId}`
  )

  const availability = useMemo(
    () => ({ ...defaultAvailability, ...(salonData?.availability || {}) }),
    [salonData]
  )

  const services = useMemo(
    () =>
      salonData?.services?.map((service) => ({
        ...service,
        shortDescription: service.description,
        mediaColor: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
        mediaLabel: (service.category || 'Service').toUpperCase(),
        includes: [
          'Professional consultation',
          'Salon-quality treatment',
          'Finish and aftercare guidance',
        ],
      })) || [],
    [salonData],
  )

  const selectedServices = useMemo(
    () => services.filter((item) => selectedServiceIds.includes(item.id)),
    [selectedServiceIds, services],
  )
  const date = selectedDate ? parseDateKey(selectedDate) : null
  const today = useMemo(() => new Date(), [])
  const todayKey = toDateKey(today)
  const currentMonth = useMemo(
    () => new Date(today.getFullYear(), today.getMonth() + monthOffset, 1),
    [monthOffset, today],
  )
  const calendarDays = useMemo(
    () => getMonthDays(currentMonth.getFullYear(), currentMonth.getMonth()),
    [currentMonth],
  )
  const timeSlots = useMemo(() => generateTimeSlots(availability), [availability])
  const bookedTimes = selectedDate
    ? availability.bookedTimesByDate?.[selectedDate] || []
    : []
  const totalPrice = useMemo(
    () => selectedServices.reduce((total, item) => total + item.price, 0),
    [selectedServices],
  )
  const totalGST = useMemo(
    () => Math.round((totalPrice || 0) * 0.18 * 100) / 100,
    [totalPrice],
  )
  const canConfirm = selectedServiceIds.length > 0 && date && selectedTime

  const isDateAvailable = useCallback((calendarDate) => {
    const dateKey = toDateKey(calendarDate)
    const dayName = weekDayNames[calendarDate.getDay()]
    return dateKey >= todayKey && availability.openDays.includes(dayName) && !availability.closedDates.includes(dateKey)
  }, [availability, todayKey])

  const selectDate = useCallback((dateKey) => {
    setSelectedDate(dateKey)
    setSelectedTime('')
  }, [])

  const changeMonth = useCallback((nextOffset) => {
    setMonthOffset(nextOffset)
    setSelectedDate('')
  }, [])

  const confirmBooking = useCallback(async () => {
    if (!canConfirm || isConfirming) return
    setIsConfirming(true)
    setBookingError('')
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
      setBookingConfirmed(true)
      // Refresh salon details so booked slots are removed from this session
      await refetch()
    } catch (requestError) {
      setBookingError(requestError.message)
      setIsConfirming(false)
    }
  }, [canConfirm, isConfirming, salonData, selectedServiceIds, selectedDate, selectedTime, refetch])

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

  if (salonError) {
    return (
      <div className="booking-page">
        <Link className="booking-back" to="/customer/explore">
          <ArrowLeft size={16} /> Back to explore
        </Link>
        <div className="booking-error-state">
          <h1>
            {salonError.status === 404
              ? 'Salon not found'
              : 'Could not load salon details'}
          </h1>
          <p className="booking-error">{salonError.message}</p>
          <Link to="/customer/explore">Browse salons</Link>
        </div>
      </div>
    )
  }

  if (!salonData) {
    return (
      <div className="booking-page">
        <LoadingState label="Loading salon details…" skeleton />
      </div>
    )
  }

  return (
    <div className="booking-page">
      {salonLoading && (
        <LoadingState label="Refreshing salon details…" compact />
      )}
      {bookingError && <p className="booking-error">{bookingError}</p>}
      {!salonLoading && (
        <>
          <BookingHeader salonData={salonData} />
          <div className="booking-layout">
            <div className="booking-steps">
              <ServiceSelection
                services={services}
                selectedServiceIds={selectedServiceIds}
                toggleService={toggleService}
                setDetailService={setDetailService}
              />
              <CalendarSection
                currentMonth={currentMonth}
                monthOffset={monthOffset}
                calendarDays={calendarDays}
                selectedDate={selectedDate}
                changeMonth={changeMonth}
                selectDate={selectDate}
                isDateAvailable={isDateAvailable}
                monthFormatter={monthFormatter}
              />
              <TimeSelection
                timeSlots={timeSlots}
                selectedTime={selectedTime}
                bookedTimes={bookedTimes}
                onSelectTime={setSelectedTime}
              />
            </div>
            <BookingSummary
              salonName={salonData.name}
              selectedServices={selectedServices}
              date={date}
              dateFormatter={dateFormatter}
              selectedTime={selectedTime}
              formatTime={formatTime}
              totalPrice={totalPrice}
              totalGST={totalGST}
              canConfirm={canConfirm}
              isConfirming={isConfirming}
              confirmed={bookingConfirmed}
              onConfirm={confirmBooking}
            />
          </div>
          {bookingConfirmed && (
            <BookingSuccess
              salonName={salonData.name}
              services={selectedServices}
              date={date}
              dateFormatter={dateFormatter}
              time={selectedTime}
              onClose={() => navigate('/customer/appointments')}
            />
          )}
          {detailService && (
            <ServiceDetailModal
              key={detailService.id}
              service={detailService}
              isSelected={selectedServiceIds.includes(detailService.id)}
              onClose={() => setDetailService(null)}
              onChoose={() => chooseService(detailService.id)}
            />
          )}
        </>
      )}
    </div>
  )
}
