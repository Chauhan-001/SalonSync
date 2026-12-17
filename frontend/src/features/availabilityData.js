export const defaultAvailability = {
  salonName: 'The Glow Room',
  phone: '+91 98765 43210',
  address: 'Indiranagar, Bengaluru',
  description: 'A calm, modern salon for hair, color, skin, and self-care.',
  openingTime: '09:00',
  closingTime: '20:00',
  slotInterval: 60,
  openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  closedDates: [],
  blockedTimes: [],
  timeSlots: [],
}

export function loadAvailability() {
  try {
    const stored = localStorage.getItem('salonsync-availability')
    return stored
      ? { ...defaultAvailability, ...JSON.parse(stored) }
      : defaultAvailability
  } catch {
    return defaultAvailability
  }
}

export function saveAvailability(availability) {
  localStorage.setItem(
    'salonsync-availability',
    JSON.stringify(availability),
  )
}

export function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function getMonthDays(year, month) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const leadingDays = firstDay.getDay()
  const days = []

  for (let index = 0; index < leadingDays; index += 1) {
    days.push(null)
  }

  for (let date = 1; date <= lastDay.getDate(); date += 1) {
    days.push(new Date(year, month, date))
  }

  while (days.length % 7 !== 0) {
    days.push(null)
  }

  return days
}

function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`
}

export function generateTimeSlots(availability) {
  if (availability.timeSlots?.length > 0) {
    return availability.timeSlots.filter(
      (time) => !(availability.blockedTimes || []).includes(time),
    )
  }

  const start = timeToMinutes(availability.openingTime)
  const end = timeToMinutes(availability.closingTime)
  const interval = Number(availability.slotInterval)
  const blockedTimes = availability.blockedTimes || []
  const slots = []

  if (!interval || end <= start) {
    return slots
  }

  for (let minutes = start; minutes < end; minutes += interval) {
    const time = minutesToTime(minutes)
    if (!blockedTimes.includes(time)) {
      slots.push(time)
    }
  }

  return slots
}

export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) {
    return 'Good morning'
  }
  if (hour < 17) {
    return 'Good afternoon'
  }
  return 'Good evening'
}
