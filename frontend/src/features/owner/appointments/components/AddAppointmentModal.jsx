import OwnerModal from '../../components/OwnerModal.jsx'

export default function AddAppointmentModal({
  showAddAppointment,
  setShowAddAppointment,
  services,
  error,
  addAppointment,
}) {
  if (!showAddAppointment) return null

  return (
    <OwnerModal
      title="Create appointment"
      subtitle="Add a new booking to the salon schedule."
      onClose={() => setShowAddAppointment(false)}
    >
      <form className="owner-modal__form" onSubmit={addAppointment}>
        {error && <p className="owner-modal__error">{error}</p>}
        <div className="owner-modal__field">
          <label htmlFor="appointment-customer">Customer name</label>
          <input id="appointment-customer" name="customer" required />
          {error && error.startsWith('Customer name') && (
            <p className="owner-modal__field-error">{error}</p>
          )}
        </div>
        <div className="owner-modal__field">
          <label htmlFor="appointment-service">Service</label>
          <select id="appointment-service" name="service" required>
            <option value="">Choose a service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
          {error && error.startsWith('Please select a service') && (
            <p className="owner-modal__field-error">{error}</p>
          )}
        </div>
        <div className="owner-modal__field">
          <label htmlFor="appointment-date">Date</label>
          <input id="appointment-date" name="date" type="date" required />
          {error && error.startsWith('Please select a date') && (
            <p className="owner-modal__field-error">{error}</p>
          )}
        </div>
        <div className="owner-modal__field">
          <label htmlFor="appointment-time">Time</label>
          <input id="appointment-time" name="time" type="time" required />
          {error && error.startsWith('Please select a time') && (
            <p className="owner-modal__field-error">{error}</p>
          )}
        </div>
        <div className="owner-modal__actions">
          <button type="button" onClick={() => setShowAddAppointment(false)}>
            Cancel
          </button>
          <button type="submit">Create appointment</button>
        </div>
      </form>
    </OwnerModal>
  )
}
