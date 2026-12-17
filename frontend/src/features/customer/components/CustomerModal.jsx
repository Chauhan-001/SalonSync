import { X } from 'lucide-react'
import './CustomerModal.css'

function CustomerModal({ title, subtitle, onClose, children }) {
  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="customer-modal-backdrop" onMouseDown={handleBackdropClick}>
      <section
        className="customer-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-modal-title"
      >
        <div className="customer-modal__heading">
          <div>
            <p>CUSTOMER DETAILS</p>
            <h2 id="customer-modal-title">{title}</h2>
            {subtitle && <span>{subtitle}</span>}
          </div>
          <button type="button" aria-label="Close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

export default CustomerModal
