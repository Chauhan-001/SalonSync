import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import Reveal from './Reveal.jsx'

export default function Hero() {
  const [heroImageError, setHeroImageError] = useState(false)

  return (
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
  )
}
