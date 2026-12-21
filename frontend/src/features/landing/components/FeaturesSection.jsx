import { Calendar, Users, Scissors, Package, FileText, BarChart3, Sparkles } from 'lucide-react'
import Reveal from './Reveal.jsx'

const ICON_MAP = {
  Calendar,
  Users,
  Scissors,
  Package,
  FileText,
  BarChart3,
}

const features = [
  { name: 'Calendar', title: 'Appointments', desc: 'Book, reschedule, and manage client visits with real-time availability.' },
  { name: 'Users', title: 'Staff Management', desc: 'Add stylists, set roles and commissions, track availability.' },
  { name: 'Scissors', title: 'Services', desc: 'Create your service menu with pricing, duration, and GST rates.' },
  { name: 'Package', title: 'Inventory', desc: 'Track product stock and get low-stock alerts.' },
  { name: 'FileText', title: 'Billing', desc: 'Generate GST-compliant invoices and track payments.' },
  { name: 'BarChart3', title: 'Analytics', desc: 'Real-time revenue, appointments, and client metrics.' },
]

export default function FeaturesSection() {
  return (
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
  )
}
