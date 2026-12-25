import './OwnerDashboard.css'
import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Calendar, Package, UserPlus, Settings } from 'lucide-react'
import StatCard from '../components/StatCard.jsx'
import OwnerAppointmentRow from '../components/OwnerAppointmentRow.jsx'
import OwnerModal from '../components/OwnerModal.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'
import { useApi } from '../../../hooks/useApi.js'
import { getGreeting } from '../../availabilityData.js'

function OwnerDashboard({ user }) {
  const navigate = useNavigate()
  const firstName = user?.name?.split(' ')[0] || 'Salon Owner'

  const {
    data: dashboardData,
    error: apiError,
    isLoading,
    refetch: refetchDashboard,
  } = useApi(
    async () => {
      const [dashboardResult, serviceResult] = await Promise.all([
        apiRequest('/api/owner/dashboard'),
        apiRequest('/api/owner/services'),
      ])
      return {
        stats: dashboardResult.stats,
        appointments: dashboardResult.appointments,
        services: serviceResult.services,
      }
    },
    []
  )

  const dashboardStats = dashboardData?.stats || {
    todayBookings: 0,
    monthlyRevenue: 0,
    activeServices: 0,
    newCustomers: 0,
  }
  const appointments = dashboardData?.appointments || []
  const services = dashboardData?.services || []

  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [error, setError] = useState('')

  const addAppointment = useCallback(async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const customer = form.get('customer')
    const serviceId = form.get('service')
    const time = form.get('time')

    // Client-side validation
    if (!customer || !customer.trim()) {
      setError('Customer name is required.')
      return
    }
    if (!serviceId) {
      setError('Please select a service.')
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
          customerName: customer,
          serviceIds: [serviceId],
          date: new Date().toISOString().slice(0, 10),
          time,
        }),
      })
      await refetchDashboard()
      setShowAddAppointment(false)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [refetchDashboard])

  if (isLoading) {
    return (
      <div className="owner-dashboard">
        <section className="owner-welcome">
          <div>
            <p>OWNER DASHBOARD</p>
            <h1>{getGreeting()}, {firstName}.</h1>
            <span>Here is what is happening at your salon today.</span>
          </div>
        </section>
        <LoadingState label="Loading dashboard…" skeleton />
      </div>
    )
  }

  return (
    <div className="owner-dashboard">
      <section className="owner-welcome">
        <div>
          <p>OWNER DASHBOARD</p>
          <h1>{getGreeting()}, {firstName}.</h1>
          <span>Here is what is happening at your salon today.</span>
        </div>
        <button type="button" onClick={() => setShowAddAppointment(true)}>
          <Plus size={16} /> Add new appointment
        </button>
      </section>

      <section className="owner-stats" aria-label="Salon overview">
        <StatCard
          label="Today's bookings"
          value={dashboardStats.todayBookings}
          note="Today"
          icon={<Calendar size={16} />}
        />
        <StatCard
          label="Monthly revenue"
          value={`₹${dashboardStats.monthlyRevenue.toLocaleString('en-IN')}`}
          note="This month"
          icon="₹"
        />
        <StatCard
          label="Active services"
          value={dashboardStats.activeServices}
          note="Available now"
          icon={<Package size={16} />}
        />
        <StatCard
          label="New customers"
          value={dashboardStats.newCustomers}
          note="Saved customers"
          icon={<UserPlus size={16} />}
        />
      </section>
      {error && <p className="owner-dashboard-error">{error}</p>}
      {apiError && <p className="owner-dashboard-error">{apiError}</p>}

      <section className="owner-appointments">
        <div className="owner-section-heading">
          <div>
            <p>UPCOMING TODAY</p>
            <h2>Today's appointments</h2>
          </div>
          <button type="button" onClick={() => navigate('/owner/appointments')}>
            View all
          </button>
        </div>

        <div className="owner-appointment-list">
          {appointments.map((appointment) => (
            <OwnerAppointmentRow
              key={appointment.id}
              appointment={appointment}
              onView={() => setSelectedAppointment(appointment)}
            />
          ))}
        </div>
      </section>

      <section className="owner-quick-actions">
        <div className="owner-section-heading">
          <div>
            <p>QUICK ACCESS</p>
            <h2>Manage your salon</h2>
          </div>
        </div>

        <div className="owner-action-grid">
          <button type="button" onClick={() => navigate('/owner/services')}>
            <Package size={16} />
            <strong>Manage services</strong>
            <small>Add, edit, or pause salon services.</small>
          </button>
          <button type="button" onClick={() => navigate('/owner/appointments')}>
            <Calendar size={16} />
            <strong>View appointments</strong>
            <small>Review upcoming and past bookings.</small>
          </button>
          <button type="button" onClick={() => navigate('/owner/settings')}>
            <Settings size={16} />
            <strong>Salon settings</strong>
            <small>Update hours, profile, and details.</small>
          </button>
        </div>
      </section>

      {showAddAppointment && (
        <OwnerModal
          title="Add new appointment"
          subtitle="Create a booking for a customer."
          onClose={() => setShowAddAppointment(false)}
        >
          <form className="owner-modal__form" onSubmit={addAppointment}>
            {error && <p className="owner-modal__error">{error}</p>}
            <div className="owner-modal__field">
              <label htmlFor="dashboard-customer">Customer name</label>
              <input id="dashboard-customer" name="customer" required />
              {error && error.startsWith('Customer name') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="dashboard-service">Service</label>
              <select id="dashboard-service" name="service" required>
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
              <label htmlFor="dashboard-time">Time</label>
              <input id="dashboard-time" name="time" type="time" required />
              {error && error.startsWith('Please select a time') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__actions">
              <button type="button" onClick={() => setShowAddAppointment(false)}>
                Cancel
              </button>
              <button type="submit">Add appointment</button>
            </div>
          </form>
        </OwnerModal>
      )}

      {selectedAppointment && (
        <OwnerModal
          title="Appointment details"
          subtitle="Booking information for today."
          onClose={() => setSelectedAppointment(null)}
        >
          <dl className="owner-modal__details">
            <div>
              <dt>Customer</dt>
              <dd>{selectedAppointment.customer}</dd>
            </div>
            <div>
              <dt>Service</dt>
              <dd>{selectedAppointment.service}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{selectedAppointment.time}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{selectedAppointment.status}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>{selectedAppointment.amount}</dd>
            </div>
          </dl>
        </OwnerModal>
      )}
    </div>
  )
}

export default OwnerDashboard
