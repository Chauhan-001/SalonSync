export default function TimeSelection({
  timeSlots,
  selectedTime,
  bookedTimes,
  onSelectTime,
}) {
  return (
    <section className="booking-section" aria-labelledby="choose-time-heading">
      <h2 className="booking-section__heading" id="choose-time-heading">
        3. Choose a time
      </h2>
      {timeSlots.length > 0 ? (
        <div className="booking-times">
          {timeSlots.map((time) => (
            <button
              key={time}
              type="button"
              className={selectedTime === time ? 'booking-time--selected' : ''}
              aria-pressed={selectedTime === time}
              disabled={bookedTimes.includes(time)}
              onClick={() => {
                if (bookedTimes.includes(time)) return
                onSelectTime(time)
              }}
            >
              {time}
            </button>
          ))}
        </div>
      ) : (
        <p className="booking-times__empty">
          No time slots are available for this schedule.
        </p>
      )}
    </section>
  )
}
