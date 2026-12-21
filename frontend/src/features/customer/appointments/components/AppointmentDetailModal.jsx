import CustomerModal from '../../../../components/customer/CustomerModal.jsx'

export default function AppointmentDetailModal({
  selectedAppointment,
  isCancelling,
  onClose,
  onCancel,
  onOpenReschedule,
}) {
  if (!selectedAppointment) return null

  return (
    <CustomerModal
      title="Appointment details"
      subtitle="Booking details for your visit."
      onClose={onClose}
    >
      <dl className="customer-modal__details">
        <div><dt>Salon</dt><dd>{selectedAppointment.salon}</dd></div>
        <div><dt>Service</dt><dd>{selectedAppointment.service}</dd></div>
        <div><dt>Date</dt><dd>{selectedAppointment.day} {selectedAppointment.month}</dd></div>
        <div><dt>Time</dt><dd>{selectedAppointment.time}</dd></div>
        <div><dt>Location</dt><dd>{selectedAppointment.location}</dd></div>
        <div><dt>Status</dt><dd>{selectedAppointment.status}</dd></div>
      </dl>
      {selectedAppointment.status !== 'Cancelled' && (
        <div className="customer-modal__actions">
          <button
            className="customer-modal__cancel"
            type="button"
            disabled={isCancelling}
            onClick={onCancel}
          >
            {isCancelling ? 'Cancelling…' : 'Cancel appointment'}
          </button>
          <button
            type="button"
            onClick={onOpenReschedule}
            className="customer-modal__reschedule"
          >
            Reschedule
          </button>
        </div>
      )}
    </CustomerModal>
  )
}
