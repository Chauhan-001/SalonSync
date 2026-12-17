import { createContext, useContext } from 'react'

export const OwnerNotificationContext = createContext({
  refreshKey: 0,
  refreshNotifications: () => {},
})

export function useOwnerNotifications() {
  return useContext(OwnerNotificationContext)
}
