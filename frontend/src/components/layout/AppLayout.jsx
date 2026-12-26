import { Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import './AppLayout.css'
import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'
import useCurrentUser from '../../services/useCurrentUser.js'
import { CurrentUserContext } from '../../services/currentUserContext.js'

function AppLayout() {
  const location = useLocation()
  const currentUser = useCurrentUser(location.state?.user)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <CurrentUserContext.Provider value={currentUser.user}>
      <div className={`app-shell ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <Header
          user={currentUser.user}
          onMenuToggle={() => setSidebarOpen((open) => !open)}
        />
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="app-shell__main">
          <Outlet />
        </main>
        {sidebarOpen && (
          <div className="app-shell__overlay" onClick={() => setSidebarOpen(false)} />
        )}
      </div>
    </CurrentUserContext.Provider>
  )
}

export default AppLayout
