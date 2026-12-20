import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Users,
  Scissors,
  Package,
  FileText,
  BarChart3,
  User,
  Building,
  Sparkles,
  Clock,
  ArrowRight,
  Sparkle,
} from 'lucide-react'
import './LandingPage.css'

function Reveal({ children, className = 'fadeInUp', delay = 0 }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.1 }
    )
    const el = ref.current
    if (el) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${className} ${visible ? 'visible' : ''}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  )
}

const ICON_MAP = {
  Calendar,
  Users,
  Scissors,
  Package,
  FileText,
  BarChart3,
}

function AudienceCard({ title, color, items, image, imageAlt }) {
  const [imageError, setImageError] = useState(false)

  return (
    <Reveal className="fadeInUp">
      <section className="audience-card" style={{ borderColor: color }}>
        <div className="audience-visual">
          {imageError ? (
            <div className="image-placeholder" style={{ backgroundColor: color }}>
              <span style={{ fontSize: 48 }}>
                {title === 'For Customers' ? <User size={48} /> : <Building size={48} />}
              </span>
            </div>
          ) : (
            <img
              className="audience-image"
              src={image}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
            />
          )}
        </div>
        <h3>{title}</h3>
        <ul>
          {items.map((item, i) => (
            <li key={i}>
              <strong>{item.title}</strong>{item.desc && ' — '}{item.desc}
            </li>
          ))}
        </ul>
      </section>
    </Reveal>
  )
}

function LandingPage() {
  const customerItems = [
    { title: 'Book appointments online', desc: 'Schedule visits with your favorite salon in seconds.' },
    { title: 'Explore nearby salons', desc: 'Browse services, prices, and ratings before you book.' },
    { title: 'Manage your profile', desc: 'Keep your details, favorites, and history in one place.' },
    { title: 'Track appointment history', desc: 'See past visits and upcoming bookings anytime.' },
  ]

  const ownerItems = [
    { title: 'Manage staff & roles', desc: 'Add stylists, set commissions, and track availability.' },
    { title: 'Service menu & pricing', desc: 'Create services with duration, price, and GST rates.' },
    { title: 'Appointment calendar', desc: 'View, confirm, reschedule, or cancel bookings daily.' },
    { title: 'Billing & GST invoices', desc: 'Generate professional invoices and track revenue.' },
  ]

  const [heroImageError, setHeroImageError] = useState(false)

  const features = [
    { name: 'Calendar', title: 'Appointments', desc: 'Book, reschedule, and manage client visits with real-time availability.' },
    { name: 'Users', title: 'Staff Management', desc: 'Add stylists, set roles and commissions, track availability.' },
    { name: 'Scissors', title: 'Services', desc: 'Create your service menu with pricing, duration, and GST rates.' },
    { name: 'Package', title: 'Inventory', desc: 'Track product stock and get low-stock alerts.' },
    { name: 'FileText', title: 'Billing', desc: 'Generate GST-compliant invoices and track payments.' },
    { name: 'BarChart3', title: 'Analytics', desc: 'Real-time revenue, appointments, and client metrics.' },
  ]

  return (
    <div className="landing-root">
      <nav className="nav-bar">
        <div className="nav-inner">
          <Link className="nav-logo" to="/">
            <img className="nav-logo-img" src="/favicon.png" alt="SalonSync logo" />
            SalonSync
          </Link>
          <div className="nav-actions">
            <Link to="/login" className="btn btn-rose">
              Login
            </Link>
            <Link to="/signup" className="btn btn-plum">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-grid">
          <div>
            <Reveal className="fadeInUp" delay={0.1}>
              <p className="hero-eyebrow">
                <Sparkles size={14} className="hero-icon" />
                Salon Management, Simplified.
              </p>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.2}>
              <h1>Run your salon.<br />Grow your business.</h1>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.3}>
              <p>
                Manage appointments, staff, services, and billing from one calm,
                simple place built for modern salon owners and their clients.
              </p>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.4}>
              <div className="hero-actions">
                <Link to="/signup" className="btn btn-plum">
                  Start for free <ArrowRight size={20} />
                </Link>
                <Link to="/login" className="btn btn-rose">
                  Log in
                </Link>
              </div>
            </Reveal>
          </div>
          <div className="hero-visual">
            {heroImageError ? (
              <div className="image-placeholder hero-fallback">
                <Sparkles size={64} />
              </div>
            ) : (
              <img
                className="hero-image"
                src="https://png.pngtree.com/background/20231117/original/pngtree-3d-rendered-visualization-of-a-beautiful-salon-interior-picture-image_6298225.jpg"
                alt="Beautiful 3D rendered salon interior"
                loading="lazy"
                decoding="async"
                onError={() => setHeroImageError(true)}
              />
            )}
            <div className="float-card" />
            <div className="float-metric float-metric-1">
              <div className="metric-label">Monthly bookings</div>
              <div className="metric-value">10K+</div>
            </div>
            <div className="float-metric float-metric-2">
              <div className="metric-label">Salons onboarded</div>
              <div className="metric-value">500+</div>
            </div>
          </div>
        </div>
      </section>

      <section className="audience-section">
        <div className="container">
          <div className="section-header">
            <Reveal className="fadeInUp" delay={0.1}>
              <p className="eyebrow">
                <Sparkles size={14} className="eyebrow-icon" />
                Built for Everyone
              </p>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.2}>
              <h2>Powerful tools for customers and owners</h2>
            </Reveal>
          </div>

          <div className="audience-grid">
            <AudienceCard
              title="For Customers"
              color="#B98280"
              items={customerItems}
              image="https://media.istockphoto.com/id/1393757157/photo/hairdresser-styling-hair-of-client.jpg?s=612x612&w=0&k=20&c=eFG5itGAkFNLeCHaoXKEYR32r9WyUPSK6aC6aBAjr8E="
              imageAlt="Customer browsing salon services on mobile"
            />
            <AudienceCard
              title="For Salon Owners"
              color="#351B2D"
              items={ownerItems}
              image="https://static.fash.com/assets/images/content/fash-how-much-does-it-cost-to-open-a-salon-owner-smiling-in-front-while-clients-getting-nail-services.jpg"
              imageAlt="Salon owner managing appointments on tablet"
            />
          </div>
        </div>
      </section>

      <section className="features-highlight">
        <div className="container">
          <div className="section-header">
            <Reveal className="fadeInUp" delay={0.1}>
              <p className="eyebrow">
                <Sparkles size={14} className="eyebrow-icon" />
                Capabilities
              </p>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.2}>
              <h2>Everything you need in one place</h2>
            </Reveal>
          </div>

          <div className="feature-rows">
            {features.map((feature, index) => {
              const Icon = ICON_MAP[feature.name]
              return (
                <Reveal key={feature.title} className="fadeInUp" delay={0.3 + index * 0.08}>
                  <div className="feature-item">
                    <div className="feature-icon">
                      <Icon size={20} />
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.desc}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="container">
          <div className="section-header">
            <Reveal className="fadeInUp" delay={0.1}>
              <p className="eyebrow">
                <Clock size={14} className="eyebrow-icon" />
                Getting Started
              </p>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.2}>
              <h2>Three steps to a better salon</h2>
            </Reveal>
          </div>

          <div className="steps">
            <Reveal className="fadeInUp" delay={0.3}>
              <div className="step">
                <div className="step-number">01</div>
                <h3>Create your account</h3>
                <p>Sign up as a customer or salon owner in under two minutes.</p>
              </div>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.4}>
              <div className="step">
                <div className="step-number">02</div>
                <h3>Set up your salon</h3>
                <p>Add services, staff, and working hours. Your salon is ready for bookings.</p>
              </div>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.5}>
              <div className="step">
                <div className="step-number">03</div>
                <h3>Start managing</h3>
                <p>Accept bookings, manage your team, and track revenue from one dashboard.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <div className="container">
          <div className="cta-inner">
            <Reveal className="fadeInUp" delay={0.2}>
              <h2>Make room for what you do best.</h2>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.3}>
              <p>
                Let SalonSync handle the operations while you focus on creating exceptional
                salon experiences.
              </p>
            </Reveal>
            <Reveal className="fadeInUp" delay={0.4}>
              <Link to="/signup" className="btn btn-plum">
                Get Started Today <ArrowRight size={20} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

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
    </div>
  )
}

export default LandingPage
