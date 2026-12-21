import { memo, useState } from 'react'
import { X, Play, Pause } from 'lucide-react'
import './ServiceDetailModal.css'

function ServiceDetailModal({ service, isSelected, onClose, onChoose }) {
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false)
  const [mediaFailed, setMediaFailed] = useState(false)

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="service-modal-backdrop" onMouseDown={handleBackdropClick}>
      <section
        className="service-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-modal-title"
      >
        <button
          className="service-modal__close"
          type="button"
          aria-label="Close service details"
          onClick={onClose}
        >
          <X size={20} />
        </button>

        <div
          className={`service-modal__media${isPreviewPlaying ? ' service-modal__media--playing' : ''}`}
          style={{ background: service.mediaColor }}
        >
          <span className="service-modal__media-label">{service.mediaLabel}</span>
          {!mediaFailed && service.videoUrl ? (
            <video
              controls
              src={service.videoUrl}
              onError={() => setMediaFailed(true)}
            />
          ) : !mediaFailed && service.imageUrl ? (
            <img
              src={service.imageUrl}
              alt={`${service.name} preview`}
              onError={() => setMediaFailed(true)}
            />
          ) : (
              <button
                type="button"
                aria-label={
                  isPreviewPlaying
                    ? `Pause ${service.name} preview`
                    : `Play ${service.name} preview`
                }
                aria-pressed={isPreviewPlaying}
                onClick={() => setIsPreviewPlaying((playing) => !playing)}
              >
                {isPreviewPlaying ? <Pause size={20} /> : <Play size={20} />}
                {isPreviewPlaying ? 'Preview playing' : 'Preview'}
              </button>
          )}
        </div>

        <div className="service-modal__content">
          <div className="service-modal__heading">
            <div>
              <p className="customer-eyebrow">SERVICE DETAILS</p>
              <h2 id="service-modal-title">{service.name}</h2>
            </div>
            <strong>₹{service.price}</strong>
          </div>

          <p className="service-modal__description">{service.description}</p>

          <div className="service-modal__facts">
            <div>
              <span>Duration</span>
              <strong>{service.duration}</strong>
            </div>
            <div>
              <span>Service type</span>
              <strong>In-salon</strong>
            </div>
          </div>

          <div className="service-modal__includes">
            <h3>What is included</h3>
            <ul>
              {service.includes.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <button
            className="service-modal__choose"
            type="button"
            onClick={onChoose}
          >
            {isSelected ? 'Selected' : `Choose ${service.name}`}
          </button>
        </div>
      </section>
    </div>
  )
}

export default memo(ServiceDetailModal)
