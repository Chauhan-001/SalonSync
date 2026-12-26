import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Compass, Calendar, Heart, X } from 'lucide-react'
import './Sidebar.css'

const iconMap = {
  Home: LayoutDashboard,
  Explore: Compass,
  Appointments: Calendar,
  Favorites: Heart,
}

const customerLinks = [
  { label: 'Home', to: '/customer', icon: 'Home' },
  { label: 'Explore', to: '/customer/explore', icon: 'Explore' },
  { label: 'Appointments', to: '/customer/appointments', icon: 'Appointments' },
  { label: 'Favorites', to: '/customer/favorites', icon: 'Favorites' },
]

function Sidebar({ isOpen, onClose }) {
  return (
    <aside className={`customer-sidebar ${isOpen ? 'open' : ''}`}>
      <button
        type="button"
        className="customer-sidebar__close"
        aria-label="Close menu"
        onClick={onClose}
      >
        <X size={20} />
      </button>
      <nav aria-label="Customer navigation">
        {customerLinks.map((link) => {
          const Icon = iconMap[link.label]
          return (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.to === '/customer'}
              className={({ isActive }) =>
                `customer-sidebar__link${isActive ? ' customer-sidebar__link--active' : ''}`
              }
            >
              <span aria-hidden="true">{Icon && <Icon size={18} />}</span>
              {link.label}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

export default memo(Sidebar)
