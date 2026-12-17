import { useCallback, useEffect, useState } from 'react'
import './OwnerServices.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import OwnerModal from '../components/OwnerModal.jsx'
import { apiRequest } from '../../../services/api.js'
import { useOwnerNotifications } from '../ownerNotificationContext.js'

function OwnerServices() {
  const { refreshNotifications } = useOwnerNotifications()
  const [services, setServices] = useState([])
  const [editingService, setEditingService] = useState(null)
  const [showServiceForm, setShowServiceForm] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/owner/services')
      .then((result) => {
        if (active) setServices(result.services)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => {
      active = false
    }
  }, [])

  const toggleService = useCallback(async (serviceId) => {
    const service = services.find((item) => item.id === serviceId)
    try {
      const result = await apiRequest(`/api/owner/services/${serviceId}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !service.active }),
      })
      setServices((currentServices) =>
        currentServices.map((item) =>
          item.id === serviceId ? result.service : item,
        ),
      )
      refreshNotifications()
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [services, refreshNotifications])

  const openAddService = useCallback(() => {
    setEditingService(null)
    setShowServiceForm(true)
  }, [])

  const openEditService = useCallback((service) => {
    setEditingService(service)
    setShowServiceForm(true)
  }, [])

  const saveService = useCallback(async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const values = {
      name: form.get('name'),
      category: form.get('category'),
      duration: form.get('duration'),
      price: Number(form.get('price')),
      description: form.get('description'),
      sacCode: form.get('sacCode') || '',
      gstRate: Number(form.get('gstRate')) || 0,
      pricingMode: form.get('pricingMode') || 'inclusive',
      imageUrl: form.get('imageUrl') || '',
      videoUrl: form.get('videoUrl') || '',
    }

    try {
      if (editingService) {
        const result = await apiRequest(
          `/api/owner/services/${editingService.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(values),
          },
        )
        setServices((currentServices) =>
          currentServices.map((service) =>
            service.id === editingService.id ? result.service : service,
          ),
        )
      } else {
        const result = await apiRequest('/api/owner/services', {
          method: 'POST',
          body: JSON.stringify({ ...values, active: true }),
        })
        setServices((currentServices) => [result.service, ...currentServices])
      }
      refreshNotifications()
      setError('')
      setShowServiceForm(false)
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [editingService, refreshNotifications])

  return (
    <div className="owner-services-page">
      <OwnerPageHeading
        eyebrow="SERVICE MENU"
        title="Services"
        description="Add, edit, and control what customers can book."
        actionLabel="Add service"
        onAction={openAddService}
      />
      {error && <p className="owner-services-error">{error}</p>}

      <section className="owner-service-grid" aria-live="polite">
        {services.map((service) => (
          <article className="owner-service-card" key={service.id}>
            <div className="owner-service-card__top">
              <span className="owner-service-card__category">
                {service.category}
              </span>
              <span
                className={`owner-service-card__status${service.active ? ' owner-service-card__status--active' : ''}`}
              >
                {service.active ? 'Active' : 'Paused'}
              </span>
            </div>
            <h2>{service.name}</h2>
            <p>{service.description}</p>
            <div className="owner-service-card__facts">
              <span>{service.duration}</span>
              <strong>₹{service.price.toLocaleString('en-IN')}</strong>
              {service.gstRate > 0 && (
                <span className="owner-service-card__gst">GST {service.gstRate}%</span>
              )}
            </div>
            <div className="owner-service-card__actions">
              <button type="button" onClick={() => openEditService(service)}>
                Edit details
              </button>
              <button
                type="button"
                onClick={() => toggleService(service.id)}
              >
                {service.active ? 'Pause' : 'Activate'}
              </button>
            </div>
          </article>
        ))}
      </section>

      {showServiceForm && (
        <OwnerModal
          title={editingService ? 'Edit service' : 'Add service'}
          subtitle="Set the details customers will see."
          onClose={() => setShowServiceForm(false)}
        >
          <form className="owner-modal__form" onSubmit={saveService}>
            <div className="owner-modal__field">
              <label htmlFor="service-name">Service name</label>
              <input
                id="service-name"
                name="name"
                defaultValue={editingService?.name || ''}
                required
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-category">Category</label>
              <select
                id="service-category"
                name="category"
                defaultValue={editingService?.category || 'Hair'}
              >
                <option>Hair</option>
                <option>Color</option>
                <option>Skin</option>
                <option>Makeup</option>
                <option>Spa</option>
              </select>
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-duration">Duration</label>
              <input
                id="service-duration"
                name="duration"
                defaultValue={editingService?.duration || ''}
                placeholder="45 min"
                required
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-price">Price</label>
              <input
                id="service-price"
                name="price"
                type="number"
                min="0"
                defaultValue={
                  editingService?.price || ''
                }
                required
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-description">Description</label>
              <textarea
                id="service-description"
                name="description"
                defaultValue={editingService?.description || ''}
                required
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-sac-code">SAC Code</label>
              <input
                id="service-sac-code"
                name="sacCode"
                type="text"
                defaultValue={editingService?.sacCode || ''}
                placeholder="e.g., 99972"
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-gst-rate">GST Rate (%)</label>
              <input
                id="service-gst-rate"
                name="gstRate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                defaultValue={editingService?.gstRate || ''}
                required
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-pricing-mode">Pricing Mode</label>
              <select
                id="service-pricing-mode"
                name="pricingMode"
                defaultValue={editingService?.pricingMode || 'inclusive'}
              >
                <option value="inclusive">Inclusive of GST</option>
                <option value="exclusive">Exclusive of GST</option>
                <option value="none">No GST</option>
              </select>
              <small className="owner-settings-calendar__hint">
                Default pricing mode for this service
              </small>
            </div>
            <div className="owner-modal__field">
              <input
                id="service-image"
                name="imageUrl"
                type="url"
                defaultValue={editingService?.imageUrl || ''}
                placeholder="https://..."
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="service-video">Video URL</label>
              <input
                id="service-video"
                name="videoUrl"
                type="url"
                defaultValue={editingService?.videoUrl || ''}
                placeholder="https://..."
              />
            </div>
            <div className="owner-modal__actions">
              <button type="button" onClick={() => setShowServiceForm(false)}>
                Cancel
              </button>
              <button type="submit">
                {editingService ? 'Save changes' : 'Add service'}
              </button>
            </div>
          </form>
        </OwnerModal>
      )}
    </div>
  )
}

export default OwnerServices
