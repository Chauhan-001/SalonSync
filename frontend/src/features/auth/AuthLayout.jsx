import './Auth.css'
import { Link } from 'react-router-dom'

function AuthLayout({ children }) {
  return (
    <main className="auth-page">
      <aside className="auth-brand" aria-label="About SalonSync">
        <Link className="auth-brand__logo" to="/login" aria-label="SalonSync home">
          <span className="auth-brand__mark" aria-hidden="true">
            S
          </span>
          SalonSync
        </Link>

        <div className="auth-brand__intro">
          <p className="eyebrow">YOUR SALON, IN SYNC</p>
          <h1>Make time for the work you love.</h1>
          <p>Keep appointments, clients, and your day in one calm, simple place.</p>
        </div>

        <div className="schedule-card" aria-label="Example appointment schedule">
          <div className="schedule-card__heading">
            <div>
              <span className="schedule-card__eyebrow">TODAY</span>
              <h2>Your day, at a glance</h2>
            </div>
            <span className="schedule-card__count">3</span>
          </div>
          <div className="schedule-card__appointment">
            <span className="schedule-card__time">10:30</span>
            <span>
              <strong>Haircut &amp; style</strong>
              <small>Priya Sharma</small>
            </span>
          </div>
          <div className="schedule-card__appointment">
            <span className="schedule-card__time">12:00</span>
            <span>
              <strong>Color refresh</strong>
              <small>Ananya Mehta</small>
            </span>
          </div>
        </div>

        <p className="auth-brand__footer">A little more organized. A lot more you.</p>
      </aside>

      <section className="auth-main" aria-label="Authentication">
        <div className="auth-main__content">{children}</div>
        <p className="auth-main__legal">SalonSync · Simple tools for salon days</p>
      </section>
    </main>
  )
}

export default AuthLayout
