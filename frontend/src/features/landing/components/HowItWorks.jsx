import { Clock } from 'lucide-react'
import Reveal from './Reveal.jsx'

export default function HowItWorks() {
  return (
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
  )
}
