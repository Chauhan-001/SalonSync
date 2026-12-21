import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Reveal from './Reveal.jsx'

export default function CTASection() {
  return (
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
  )
}
