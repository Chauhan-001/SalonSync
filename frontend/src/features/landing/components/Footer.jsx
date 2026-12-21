import { Sparkle } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <div className="footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <img className="footer-logo-img" src="/favicon.png" alt="SalonSync logo" />
              <span style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: '600', color: 'var(--white)' }}>SalonSync</span>
            </div>
            <p>
              The all-in-one salon management platform that helps salon owners manage
              appointments, staff, services, and billing digitally.
            </p>
            <div className="footer-social">
              <a href="#" aria-label="Instagram">
                <Sparkle size={18} />
              </a>
              <a href="#" aria-label="Facebook">
                <Sparkle size={18} />
              </a>
              <a href="#" aria-label="Twitter">
                <Sparkle size={18} />
              </a>
            </div>
          </div>

          <div className="footer-column">
            <h4>For Customers</h4>
            <ul>
              <li><Link to="/login">Book Appointments</Link></li>
              <li><Link to="/signup">Explore Salons</Link></li>
              <li><Link to="/login">Manage Profile</Link></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>For Owners</h4>
            <ul>
              <li><Link to="/signup">Manage Staff</Link></li>
              <li><Link to="/signup">Service Menu</Link></li>
              <li><Link to="/signup">Billing & Invoices</Link></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Company</h4>
            <ul>
              <li><Link to="/login">About</Link></li>
              <li><Link to="/login">Contact</Link></li>
              <li><Link to="/login">Support</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-copy">&copy; 2026 SalonSync. All rights reserved.</div>
        </div>
      </div>
    </footer>
  )
}
