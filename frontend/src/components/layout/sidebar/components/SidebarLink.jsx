import { NavLink } from 'react-router-dom'
import { Home, Compass, Calendar, Heart } from 'lucide-react'

const iconMap = {
  Home,
  Compass,
  Calendar,
  Heart,
}

function SidebarLink({ label, to, icon }) {
  const Icon = iconMap[icon]

  return (
    <NavLink
      to={to}
      end={to === '/customer'}
      className={({ isActive }) =>
        `app-sidebar__link${isActive ? ' app-sidebar__link--active' : ''}`
      }
    >
      <span aria-hidden="true"><Icon size={18} /></span>
      {label}
    </NavLink>
  )
}

export default SidebarLink
