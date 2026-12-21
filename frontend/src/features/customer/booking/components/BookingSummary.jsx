export default function BookingSummary({
  salonName,
  selectedServices,
  date,
  dateFormatter,
  selectedTime,
  formatTime,
  totalPrice,
  totalGST,
  canConfirm,
  onConfirm,
}) {
  return (
    <aside className="booking-summary">
      <p className="customer-eyebrow">YOUR BOOKING</p>
      <h2>Appointment summary</h2>
      <dl>
        <div>
          <dt>Salon</dt>
          <dd>{salonName}</dd>
        </div>
        <div>
          <dt>Services</dt>
          <dd>
            {selectedServices.length > 0
              ? selectedServices.map((item) => item.name).join(', ')
              : 'Choose your services'}
          </dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>{date ? dateFormatter.format(date) : 'Choose a date'}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{selectedTime ? formatTime(selectedTime) : 'Choose a time'}</dd>
        </div>
      </dl>
      <div className="booking-summary__total">
        <span>Total</span>
        <strong>{selectedServices.length > 0 ? `₹${totalPrice}` : '—'}</strong>
      </div>
      {totalGST > 0 && (
        <div className="booking-summary__total">
          <span>GST</span>
          <span>₹{totalGST.toFixed(2)}</span>
        </div>
      )}
      <button
        type="button"
        disabled={!canConfirm}
        onClick={onConfirm}
      >
        Confirm appointment
      </button>
      <small>Select one or more services, a date, and a time to continue.</small>
    </aside>
  )
}
