import { useState } from 'react'
import { User, Building } from 'lucide-react'
import Reveal from './Reveal.jsx'

export default function AudienceCard({ title, color, items, image, imageAlt }) {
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
