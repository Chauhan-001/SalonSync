import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import AudienceSection from './components/AudienceSection.jsx'
import FeaturesSection from './components/FeaturesSection.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import CTASection from './components/CTASection.jsx'
import Footer from './components/Footer.jsx'
import './LandingPage.css'

export default function LandingPage() {
  return (
    <div className="landing-root">
      <Navbar />
      <Hero />
      <AudienceSection />
      <FeaturesSection />
      <HowItWorks />
      <CTASection />
      <Footer />
    </div>
  )
}
