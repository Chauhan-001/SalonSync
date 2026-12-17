import { Outlet, useLocation } from 'react-router-dom'
import './AppLayout.css'
import Header from './Header.jsx'
import Sidebar from './sidebar/Sidebar.jsx'
import useCurrentUser from '../../services/useCurrentUser.js'
import { CurrentUserContext } from '../../services/currentUserContext.js'

function AppLayout() {
  const location = useLocation()
  const currentUser = useCurrentUser(location.state?.user)

  return (
    <CurrentUserContext.Provider value={currentUser.user}>
      <div className="app-shell">
        <Header user={currentUser.user} />
        <Sidebar />
        <main className="app-shell__main">
          <Outlet />
        </main>
      </div>
    </CurrentUserContext.Provider>
  )
}

export default AppLayout
