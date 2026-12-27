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
  isConfirming,
  confirmed,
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
      <div className="booking-summary__actions">
        {confirmed ? (
          <div className="confirmation-card">
            <div className="confirmation-icon">
              <svg className="checkmark" width="80" height="80" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="36"
                  stroke="#2e7d32"
                  strokeWidth="3"
                  fill="none"
                />
                <path
                  d="M28 47 L37 56 L54 30"
                  stroke="#2e7d32"
                  strokeWidth="4"
                  fill="none"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <p className="confirmation-title">Appointment confirmed!</p>
            </div>
            <p className="confirmation-message">
              Your appointment at <strong>{salonName}</strong> has been confirmed.
            </p>
          </div>
        ) : (
          <button
            type="button"
            disabled={!canConfirm || isConfirming}
            onClick={onConfirm}
            className={
              isConfirming
                ? 'booking-summary__confirm confirm-confirming'
                : 'booking-summary__confirm'
            }
          >
            {isConfirming ? (
              <>
                <span className="confirm-spinner"></span>
                Confirming…
              </>
            ) : (
              'Confirm appointment'
            )}
          </button>
        )}
        <small>Select one or more services, a date, and a time to continue.</small>
      </div>
    </aside>
  )
}
