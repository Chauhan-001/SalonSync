import { useCallback, useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import './OwnerLayout.css'
import OwnerHeader from './OwnerHeader.jsx'
import OwnerSidebar from './OwnerSidebar.jsx'
import useCurrentUser from '../../../services/useCurrentUser.js'
import { CurrentUserContext } from '../../../services/currentUserContext.js'
import { OwnerNotificationContext } from '../ownerNotificationContext.js'

function OwnerLayout() {
  const location = useLocation()
  const currentUser = useCurrentUser(location.state?.user)
  const [refreshKey, setRefreshKey] = useState(0)
  const refreshNotifications = useCallback(() => {
    setRefreshKey((currentKey) => currentKey + 1)
  }, [])
  const notificationContext = useMemo(
    () => ({ refreshKey, refreshNotifications }),
    [refreshKey, refreshNotifications],
  )

  return (
    <CurrentUserContext.Provider value={currentUser.user}>
      <OwnerNotificationContext.Provider value={notificationContext}>
        <div className="owner-shell">
          <OwnerHeader user={currentUser.user} />
          <OwnerSidebar />
          <main className="owner-shell__main">
            <Outlet />
          </main>
        </div>
      </OwnerNotificationContext.Provider>
    </CurrentUserContext.Provider>
  )
}

export default OwnerLayout
