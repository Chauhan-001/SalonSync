import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function BookingHeader({ salonData }) {
  return (
    <div className="booking-page">
      <Link className="booking-back" to="/customer/explore">
        <ArrowLeft size={16} /> Back to explore
      </Link>

      <section className="booking-salon">
        <div
          className="booking-salon__visual"
          style={{ background: salonData.color }}
          aria-hidden="true"
        >
          {salonData.initial}
        </div>
        <div>
          <p className="customer-eyebrow">BOOK AN APPOINTMENT</p>
          <h1>{salonData.name}</h1>
          <p>{salonData.location} · ★ {salonData.rating}</p>
        </div>
      </section>
    </div>
  )
}
