import './Customer.css'
import { ArrowRight } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppointmentCard from '../../../components/customer/AppointmentCard.jsx'
import CustomerModal from '../../../components/customer/CustomerModal.jsx'
import SalonCard from '../../../components/customer/SalonCard.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'
import { useApi } from '../../../hooks/useApi.js'
import { formatTime, getGreeting } from '../../availabilityData.js'

function CustomerDashboard({ user }) {
  const navigate = useNavigate()
  const firstName = user?.name?.split(' ')[0] || 'Asha'
  const [selectedAppointment, setSelectedAppointment] = useState(null)

  const { data: dashboardData, error: apiError, isLoading } = useApi(
    async () => {
      const [appointmentResult, salonResult] = await Promise.all([
        apiRequest('/api/customer/appointments'),
        apiRequest('/api/customer/salons'),
      ])
      return {
        appointments: appointmentResult.appointments.map((appointment) => ({
          ...appointment,
          time: formatTime(appointment.time),
        })),
        salons: salonResult.salons,
      }
    },
    []
  )

  const appointments = useMemo(() => dashboardData?.appointments || [], [
    dashboardData,
  ])
  const salons = dashboardData?.salons || []

  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.type === 'upcoming')
        .slice(0, 1),
    [appointments],
  )

  const openBooking = useCallback((salon) => {
    navigate(`/customer/book/${salon.slug || salon.ownerId}`)
  }, [navigate])

  return (
    <div className="customer-dashboard">
      <section className="customer-hero">
        <div>
          <p className="customer-eyebrow">CUSTOMER HOME</p>
          <h1>{getGreeting()}, {firstName}.</h1>
          <p>Ready for a little self-care? Find your next favorite salon.</p>
        </div>
        <button
          type="button"
          className="customer-hero__button"
          onClick={() => navigate('/customer/explore')}
        >
          Book an appointment <ArrowRight size={16} />
        </button>
      </section>

      {isLoading ? (
        <LoadingState label="Loading your dashboard…" skeleton />
      ) : (
        <>
      <section className="customer-section">
        <div className="customer-section__heading">
          <div>
            <p className="customer-eyebrow">YOUR PLAN</p>
            <h2>Upcoming appointment</h2>
          </div>
          <button type="button" onClick={() => navigate('/customer/appointments')}>
            View all
          </button>
        </div>
        {upcomingAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment.id}
            appointment={appointment}
            onView={() => setSelectedAppointment(appointment)}
          />
        ))}
      </section>
      {apiError && <p className="customer-dashboard-error">{apiError.message}</p>}

      <section className="customer-section">
        <div className="customer-section__heading">
          <div>
            <p className="customer-eyebrow">NEAR YOU</p>
            <h2>Popular salons</h2>
          </div>
          <button type="button" onClick={() => navigate('/customer/explore')}>
            Explore all
          </button>
        </div>
        <div className="salon-grid">
          {salons.slice(0, 3).map((salon) => (
            <SalonCard
              key={salon.id}
              salon={{
                ...salon,
                initial: salon.name.charAt(0),
                price: salon.services[0]
                  ? `From ₹${salon.services[0].price}`
                  : 'No services',
                color: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
              }}
              onAction={() => openBooking(salon)}
            />
          ))}
        </div>
      </section>

      {selectedAppointment && (
        <CustomerModal
          title="Appointment details"
          subtitle="Your upcoming salon appointment."
          onClose={() => setSelectedAppointment(null)}
        >
          <dl className="customer-modal__details">
            <div><dt>Salon</dt><dd>{selectedAppointment.salon}</dd></div>
            <div><dt>Service</dt><dd>{selectedAppointment.service}</dd></div>
            <div><dt>Date</dt><dd>{selectedAppointment.day} {selectedAppointment.month}</dd></div>
            <div><dt>Time</dt><dd>{selectedAppointment.time}</dd></div>
          </dl>
        </CustomerModal>
      )}
        </>
      )}
    </div>
  )
}

export default CustomerDashboard
