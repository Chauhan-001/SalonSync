import OwnerModal from '../../components/OwnerModal.jsx'

export default function RescheduleModal({
  rescheduling,
  rescheduleDate,
  rescheduleTime,
  onClose,
  onSubmit,
  onDateChange,
  onTimeChange,
}) {
  if (!rescheduling) return null

  return (
    <OwnerModal
      title="Reschedule appointment"
      subtitle="Choose a new date and time."
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="owner-modal__reschedule-form">
        <div className="owner-modal__field">
          <label htmlFor="reschedule-date">New date</label>
          <input
            id="reschedule-date"
            type="date"
            value={rescheduleDate}
            onChange={(event) => onDateChange(event.target.value)}
            required
          />
        </div>
        <div className="owner-modal__field">
          <label htmlFor="reschedule-time">New time</label>
          <input
            id="reschedule-time"
            type="time"
            value={rescheduleTime}
            onChange={(event) => onTimeChange(event.target.value)}
            required
          />
        </div>
        <div className="owner-modal__actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit">
            Confirm reschedule
          </button>
        </div>
      </form>
    </OwnerModal>
  )
}
