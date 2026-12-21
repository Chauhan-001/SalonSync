export default function CalendarSection({
  currentMonth,
  calendarDays,
  selectedDate,
  changeMonth,
  selectDate,
  isDateAvailable,
}) {
  const weekDayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const toDateKey = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  return (
    <section className="booking-section" aria-labelledby="pick-date-heading">
      <h2 className="booking-section__heading" id="pick-date-heading">
        2. Pick a date
      </h2>
      <div className="booking-calendar__toolbar">
        <button
          type="button"
          aria-label="Previous month"
          disabled={currentMonth.getMonth() === 0}
          onClick={() => changeMonth(currentMonth.getMonth() - 1)}
        >
          ←
        </button>
        <strong>{currentMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' })}</strong>
        <button
          type="button"
          aria-label="Next month"
          disabled={currentMonth.getMonth() === 11}
          onClick={() => changeMonth(currentMonth.getMonth() + 1)}
        >
          →
        </button>
      </div>
      <div className="booking-calendar__weekdays" aria-hidden="true">
        {weekDayNames.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="booking-calendar">
        {calendarDays.map((calendarDate, index) => {
          if (!calendarDate) return <span key={`blank-${index}`} />
          const dateKey = toDateKey(calendarDate)
          const available = isDateAvailable(calendarDate)
          return (
            <button
              key={dateKey}
              type="button"
              className={
                selectedDate === dateKey
                  ? 'booking-calendar__date--selected'
                  : ''
              }
              aria-pressed={selectedDate === dateKey}
              disabled={!available}
              onClick={() => selectDate(dateKey)}
            >
              {calendarDate.getDate()}
            </button>
          )
        })}
      </div>
    </section>
  )
}
