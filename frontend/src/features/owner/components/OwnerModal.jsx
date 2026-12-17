import { X } from 'lucide-react'
import './OwnerModal.css'

function OwnerModal({ title, subtitle, onClose, children }) {
  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="owner-modal-backdrop" onMouseDown={handleBackdropClick}>
      <section
        className="owner-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-modal-title"
      >
        <div className="owner-modal__heading">
          <div>
            <p>OWNER ACTION</p>
            <h2 id="owner-modal-title">{title}</h2>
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

export default OwnerModal
