import CustomerDashboard from './CustomerDashboard.jsx'
import { useCurrentUserContext } from '../../../services/currentUserContext.js'

function CustomerPage() {
  const user = useCurrentUserContext()
  return <CustomerDashboard user={user} />
}

export default CustomerPage
