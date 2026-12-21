import OwnerModal from '../../components/OwnerModal.jsx'

export default function AppointmentDetailModal({
  selectedAppointment,
  isCancelling,
  onClose,
  onCancel,
  onOpenReschedule,
  onMarkCompleted,
}) {
  if (!selectedAppointment) return null

  return (
    <OwnerModal
      title="Appointment details"
      subtitle="Complete booking information."
      onClose={onClose}
    >
      <dl className="owner-modal__details">
        <div><dt>Customer</dt><dd>{selectedAppointment.customer}</dd></div>
        <div><dt>Service</dt><dd>{selectedAppointment.service}</dd></div>
        <div><dt>Date</dt><dd>{selectedAppointment.date}</dd></div>
        <div><dt>Time</dt><dd>{selectedAppointment.time}</dd></div>
        <div><dt>Status</dt><dd>{selectedAppointment.status}</dd></div>
        <div><dt>Amount</dt><dd>{selectedAppointment.amount}</dd></div>
      </dl>
      {selectedAppointment.status !== 'Cancelled' && (
        <div className="owner-modal__actions">
          <button
            type="button"
            className="owner-modal__close"
            onClick={onClose}
          >
            Close
          </button>
          <button
            className="owner-modal__cancel"
            type="button"
            disabled={isCancelling}
            onClick={onCancel}
          >
            {isCancelling ? 'Cancelling…' : 'Cancel appointment'}
          </button>
          {selectedAppointment.status !== 'Completed' && (
            <button
              type="button"
              onClick={onMarkCompleted}
              className="owner-modal__complete"
            >
              Mark as Completed
            </button>
          )}
          <button
            type="button"
            onClick={onOpenReschedule}
            className="owner-modal__reschedule"
          >
            Reschedule
          </button>
        </div>
      )}
    </OwnerModal>
  )
}
