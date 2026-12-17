export class NotificationService {
  static async sendBookingConfirmation({ customerEmail, customerName, salonName, date, time, services, amount }) {
    console.log('[Notification] Booking confirmation:', {
      to: customerEmail,
      customer: customerName,
      salon: salonName,
      date,
      time,
      services,
      amount,
    })
  }

  static async sendCancellationNotice({ customerEmail, customerName, salonName, date, time }) {
    console.log('[Notification] Cancellation notice:', {
      to: customerEmail,
      customer: customerName,
      salon: salonName,
      date,
      time,
    })
  }

  static async sendStatusUpdate({ customerEmail, customerName, salonName, status }) {
    console.log('[Notification] Status update:', {
      to: customerEmail,
      customer: customerName,
      salon: salonName,
      status,
    })
  }

  static async sendSMS({ phone, message }) {
    console.log('[SMS]', phone, message)
  }
}
