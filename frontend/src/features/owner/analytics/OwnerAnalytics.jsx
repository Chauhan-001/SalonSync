import { useEffect, useState } from 'react'
import { Square, Package, Circle, Star } from 'lucide-react'
import './OwnerAnalytics.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import StatCard from '../components/StatCard.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'

function OwnerAnalytics() {
  const [stats, setStats] = useState(null)
  const [recentAppointments, setRecentAppointments] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    apiRequest('/api/owner/analytics')
      .then((result) => {
        if (!active) return
        setStats(result.stats)
        setRecentAppointments(result.recentAppointments || [])
        setLoading(false)
      })
      .catch((requestError) => {
        setError(requestError.message)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="owner-analytics-page">
        <OwnerPageHeading
          eyebrow="ANALYTICS"
          title="Analytics"
          description="Track your salon performance and growth."
        />
        <LoadingState label="Loading analytics…" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="owner-analytics-page">
        <OwnerPageHeading
          eyebrow="ANALYTICS"
          title="Analytics"
          description="Track your salon performance and growth."
        />
        <p className="owner-analytics-error">{error}</p>
      </div>
    )
  }

  return (
    <div className="owner-analytics-page">
      <OwnerPageHeading
        eyebrow="ANALYTICS"
        title="Analytics"
        description="Track your salon performance and growth."
      />

      <section className="owner-analytics-stats" aria-label="Salon performance overview">
        <StatCard
          label="Today's bookings"
          value={stats.todayBookings}
          note="Today"
          icon={<Square size={16} />}
        />
        <StatCard
          label="Monthly bookings"
          value={stats.monthlyBookings}
          note="This month"
          icon={<Square size={16} />}
        />
        <StatCard
          label="Monthly revenue"
          value={`₹${stats.monthlyRevenue.toLocaleString('en-IN')}`}
          note="This month"
          icon="₹"
        />
        <StatCard
          label="Active services"
          value={stats.activeServices}
          note="Available now"
          icon={<Package size={16} />}
        />
        <StatCard
          label="Total customers"
          value={stats.totalCustomers}
          note="Saved customers"
          icon={<Circle size={16} />}
        />
        <StatCard
          label="Average rating"
          value={stats.averageRating.toFixed(1)}
          note="From {stats.totalReviews} reviews"
          icon={<Star size={16} fill="#56374f" />}
        />
      </section>

      <section className="owner-analytics-recent">
        <div className="owner-analytics-recent__heading">
          <h2>Recent appointments</h2>
        </div>
        {recentAppointments.length > 0 ? (
          <table className="owner-analytics-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentAppointments.map((appointment) => (
                <tr key={appointment.id}>
                  <td>{appointment.time}</td>
                  <td>{appointment.customer}</td>
                  <td>{appointment.service}</td>
                  <td>
                    <span
                      className={`owner-analytics-status owner-analytics-status--${appointment.status.toLowerCase()}`}
                    >
                      {appointment.status}
                    </span>
                  </td>
                  <td>₹{appointment.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="owner-analytics-empty">
            <p>No recent appointments.</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default OwnerAnalytics
