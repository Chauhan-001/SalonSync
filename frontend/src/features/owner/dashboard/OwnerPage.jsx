import OwnerDashboard from './OwnerDashboard.jsx'
import { useCurrentUserContext } from '../../../services/currentUserContext.js'

function OwnerPage() {
  const user = useCurrentUserContext()
  return <OwnerDashboard user={user} />
}

export default OwnerPage
