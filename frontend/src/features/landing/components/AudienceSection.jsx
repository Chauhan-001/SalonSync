import { Sparkles } from 'lucide-react'
import Reveal from './Reveal.jsx'
import AudienceCard from './AudienceCard.jsx'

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

export default function AudienceSection() {
  return (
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
  )
}
