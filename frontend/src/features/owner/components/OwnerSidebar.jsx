import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  Scissors,
  Users,
  Settings,
  UserCheck,
  Receipt,
  Package,
} from 'lucide-react'

const iconMap = {
  Dashboard: LayoutDashboard,
  Schedule: CalendarDays,
  Appointments: Calendar,
  Services: Scissors,
  Customers: Users,
  Staff: UserCheck,
  Billing: Receipt,
  Products: Package,
  Settings: Settings,
}

const ownerLinks = [
  { label: 'Dashboard', to: '/owner', icon: 'Dashboard' },
  { label: 'Appointments', to: '/owner/appointments', icon: 'Appointments' },
  { label: 'Services', to: '/owner/services', icon: 'Services' },
  { label: 'Products', to: '/owner/products', icon: 'Products' },
  { label: 'Customers', to: '/owner/customers', icon: 'Customers' },
  { label: 'Staff', to: '/owner/staff', icon: 'Staff' },
  { label: 'Billing', to: '/owner/billing/new', icon: 'Billing' },
  { label: 'Schedule', to: '/owner/schedule', icon: 'Schedule', featured: true },
]

function OwnerSidebar() {
  const renderLink = (link) => {
    const Icon = iconMap[link.label]
    return (
      <NavLink
        key={link.label}
        to={link.to}
        end={link.to === '/owner'}
        className={({ isActive }) =>
          [
            'owner-sidebar__link',
            link.featured ? 'owner-sidebar__link--featured' : '',
            isActive ? 'owner-sidebar__link--active' : '',
          ]
            .filter(Boolean)
            .join(' ')
        }
      >
        <span aria-hidden="true">{Icon && <Icon size={18} />}</span>
        {link.label}
      </NavLink>
    )
  }

  return (
    <aside className="owner-sidebar">
      <nav aria-label="Owner navigation">{ownerLinks.map(renderLink)}</nav>
      <div className="owner-sidebar__footer">
        {renderLink({ label: 'Settings', to: '/owner/settings', icon: 'Settings' })}
      </div>
    </aside>
  )
}

export default memo(OwnerSidebar)
