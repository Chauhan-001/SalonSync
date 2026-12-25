import { useEffect, useState } from 'react'
import './OwnerSettings.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'

function OwnerSettings() {
  const [settings, setSettings] = useState({})
  const [gstRegistered, setGstRegistered] = useState(false)
  const [gstin, setGstIN] = useState('')
  const [businessState, setBusinessState] = useState('')
  const [gstRegistrationScheme, setGstRegistrationScheme] = useState('regular')
  const [gstEffectiveDate, setGstEffectiveDate] = useState('')
  const [defaultPricingMode, setDefaultPricingMode] = useState('inclusive')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    apiRequest('/api/owner/settings')
      .then((result) => {
        if (!active) return
        if (result.settings) {
          setSettings(result.settings)
          setGstRegistered(!!result.settings.gstRegistered)
          setGstIN(result.settings.gstin || '')
          setBusinessState(result.settings.businessState || '')
          setGstRegistrationScheme(result.settings.gstRegistrationScheme || 'regular')
          setGstEffectiveDate(result.settings.gstEffectiveDate || '')
          setDefaultPricingMode(result.settings.defaultPricingMode || 'inclusive')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function saveSettings(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const salonName = form.get('salonName')
    if (!salonName || !salonName.trim()) {
      setError('Salon name is required.')
      return
    }

    try {
      const result = await apiRequest('/api/owner/settings', {
        method: 'PUT',
        body: JSON.stringify({
          salonName,
          phone: form.get('phone'),
          address: form.get('address'),
          description: form.get('description'),
          gstRegistered: form.get('gstRegistered') === 'on',
          gstin: form.get('gstin') || '',
          businessState: form.get('businessState') || '',
          gstRegistrationScheme: form.get('gstRegistrationScheme') || 'regular',
          gstEffectiveDate: form.get('gstEffectiveDate') || undefined,
          defaultPricingMode: form.get('defaultPricingMode') || 'inclusive',
        }),
      })
      setSettings(result.settings)
      setError('')
      setSaved(true)
    } catch (requestError) {
      setError(requestError.message)
      setSaved(false)
    }
  }

  const heading = {
    eyebrow: 'SALON SETTINGS',
    title: 'Settings',
    description: 'Update your salon profile and tax details.',
  }

  if (isLoading) {
    return (
      <div className="owner-settings-page">
        <OwnerPageHeading {...heading} />
        <LoadingState label="Loading settings…" />
      </div>
    )
  }

  return (
    <div className="owner-settings-page">
      <OwnerPageHeading {...heading} />

      <form className="owner-settings-form" onSubmit={saveSettings}>
        {error && <p className="owner-settings__error">{error}</p>}
        <section className="owner-settings-card">
          <h2>Salon profile</h2>
          <div className="owner-settings-card__grid">
            <div className="owner-modal__field">
              <label htmlFor="settings-name">Salon name</label>
              <input
                id="settings-name"
                name="salonName"
                defaultValue={settings.salonName}
                required
              />
              {error && error.startsWith('Salon name') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-phone">Phone number</label>
              <input
                id="settings-phone"
                name="phone"
                defaultValue={settings.phone}
              />
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <label htmlFor="settings-address">Address</label>
              <input
                id="settings-address"
                name="address"
                defaultValue={settings.address}
                required
              />
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <label htmlFor="settings-description">About your salon</label>
              <textarea
                id="settings-description"
                name="description"
                defaultValue={settings.description}
              />
            </div>
          </div>
        </section>

        <section className="owner-settings-card">
          <h2>GST Configuration</h2>
          <div className="owner-settings-card__grid">
            <div className="owner-modal__field">
              <label htmlFor="settings-gst-registered">
                <input
                  type="checkbox"
                  checked={gstRegistered}
                  onChange={() => setGstRegistered(!gstRegistered)}
                />
                GST Registered
              </label>
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-gstin">GSTIN</label>
              <input
                id="settings-gstin"
                name="gstin"
                type="text"
                defaultValue={gstin || ''}
                placeholder="22AAAAA0000A1Z5"
                maxLength="15"
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-business-state">Business State</label>
              <input
                id="settings-business-state"
                name="businessState"
                type="text"
                defaultValue={businessState || ''}
                placeholder="e.g., Karnataka"
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-gst-registration-scheme">Registration Scheme</label>
              <select
                id="settings-gst-registration-scheme"
                name="gstRegistrationScheme"
                defaultValue={gstRegistrationScheme || 'regular'}
              >
                <option value="regular">Regular</option>
                <option value="composition">Composition</option>
              </select>
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-gst-effective-date">GST Effective Date</label>
              <input
                id="settings-gst-effective-date"
                name="gstEffectiveDate"
                type="date"
                defaultValue={gstEffectiveDate || ''}
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-default-pricing-mode">Default Pricing Mode</label>
              <select
                id="settings-default-pricing-mode"
                name="defaultPricingMode"
                defaultValue={defaultPricingMode || 'inclusive'}
              >
                <option value="inclusive">Inclusive of GST</option>
                <option value="exclusive">Exclusive of GST</option>
                <option value="none">No GST</option>
              </select>
              <small className="owner-settings-calendar__hint">
                Default pricing mode for new services and products
              </small>
            </div>
          </div>
        </section>

        <div className="owner-settings-form__actions">
          <button type="submit">Save settings</button>
          <span role="status" aria-live="polite">
            {saved ? 'Settings saved for this session.' : ''}
          </span>
          {error && <span className="owner-settings-error">{error}</span>}
        </div>
      </form>
    </div>
  )
}

export default OwnerSettings
