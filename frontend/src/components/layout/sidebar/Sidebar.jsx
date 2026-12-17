import { memo } from 'react'
import './styles/Sidebar.css'
import SidebarHelp from './components/SidebarHelp.jsx'
import SidebarLink from './components/SidebarLink.jsx'
import sidebarLinks from './data/sidebarLinks.js'

function Sidebar() {
  return (
    <aside className="app-sidebar">
      <nav className="app-sidebar__nav" aria-label="Customer navigation">
        {sidebarLinks.map((link) => (
          <SidebarLink key={link.label} {...link} />
        ))}
      </nav>

      <SidebarHelp />
    </aside>
  )
}

export default memo(Sidebar)
