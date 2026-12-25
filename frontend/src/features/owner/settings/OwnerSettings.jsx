import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import './OwnerSettings.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import {
  defaultAvailability,
  getMonthDays,
  toDateKey,
} from '../../availabilityData.js'
import { apiRequest } from '../../../services/api.js'

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function OwnerSettings() {
  const [settings, setSettings] = useState(defaultAvailability)
  const [openDays, setOpenDays] = useState(defaultAvailability.openDays)
  const [closedDates, setClosedDates] = useState(defaultAvailability.closedDates)
  const [timeSlots, setTimeSlots] = useState(defaultAvailability.timeSlots)
  const [timeSlotDraft, setTimeSlotDraft] = useState('')
  const [monthOffset, setMonthOffset] = useState(0)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [gstRegistered, setGstRegistered] = useState(false)
  const [gstin, setGstIN] = useState('')
  const [businessState, setBusinessState] = useState('')
  const [gstRegistrationScheme, setGstRegistrationScheme] = useState('regular')
  const [gstEffectiveDate, setGstEffectiveDate] = useState('')
  const [defaultPricingMode, setDefaultPricingMode] = useState('inclusive')

  useEffect(() => {
    let active = true

    apiRequest('/api/owner/settings')
      .then((result) => {
        if (!active) return
        if (result.settings) {
          setSettings(result.settings)
          setOpenDays(result.settings.openDays || [])
          setClosedDates(result.settings.closedDates || [])
          setTimeSlots(result.settings.timeSlots || [])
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

    // Client-side validation
    const salonName = form.get('salonName')
    const openingTime = form.get('openingTime')
    const closingTime = form.get('closingTime')
    if (!salonName || !salonName.trim()) {
      setError('Salon name is required.')
      return
    }
    if (!openingTime) {
      setError('Opening time is required.')
      return
    }
    if (!closingTime) {
      setError('Closing time is required.')
      return
    }

    const nextSettings = {
      openingTime: form.get('openingTime'),
      closingTime: form.get('closingTime'),
      slotInterval: Number(form.get('slotInterval')),
      taxPercentage: Number(form.get('taxPercentage')) || 0,
      openDays,
      closedDates,
      blockedTimes: form
        .get('blockedTimes')
        .split(',')
        .map((time) => time.trim())
        .filter(Boolean),
      timeSlots,
      gstRegistered: form.get('gstRegistered') === 'on',
      gstin: form.get('gstin') || '',
      businessState: form.get('businessState') || '',
      gstRegistrationScheme: form.get('gstRegistrationScheme') || 'regular',
      gstEffectiveDate: form.get('gstEffectiveDate') || undefined,
      defaultPricingMode: form.get('defaultPricingMode') || 'inclusive',
    }

    const profile = {
      salonName: form.get('salonName'),
      phone: form.get('phone'),
      address: form.get('address'),
      description: form.get('description'),
    }

    try {
      const result = await apiRequest('/api/owner/settings', {
        method: 'PUT',
        body: JSON.stringify({ ...nextSettings, ...profile }),
      })
      setSettings(result.settings)
      setOpenDays(result.settings.openDays)
      setClosedDates(result.settings.closedDates || [])
      setTimeSlots(result.settings.timeSlots || [])
      setError('')
      setSaved(true)
    } catch (requestError) {
      setError(requestError.message)
      setSaved(false)
    }
  }

  const toggleOpenDay = useCallback((day) => {
    setOpenDays((currentDays) =>
      currentDays.includes(day)
        ? currentDays.filter((item) => item !== day)
        : [...currentDays, day],
    )
  }, [])

  const toggleClosedDate = useCallback((dateKey) => {
    setClosedDates((currentDates) =>
      currentDates.includes(dateKey)
        ? currentDates.filter((date) => date !== dateKey)
        : [...currentDates, dateKey],
    )
  }, [])

  function addTimeSlot() {
    if (
      timeSlotDraft &&
      !timeSlots.includes(timeSlotDraft)
    ) {
      setTimeSlots((currentSlots) =>
        [...currentSlots, timeSlotDraft].sort(),
      )
      setTimeSlotDraft('')
    }
  }

  const today = useMemo(() => new Date(), [])
  const currentMonth = useMemo(
    () =>
      new Date(
        today.getFullYear(),
        today.getMonth() + monthOffset,
        1,
      ),
    [monthOffset, today],
  )
  const monthDays = useMemo(
    () =>
      getMonthDays(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
      ),
    [currentMonth],
  )

  if (isLoading) {
    return (
      <div className="owner-settings-page">
        <OwnerPageHeading
          eyebrow="SALON SETTINGS"
          title="Settings"
          description="Update your salon profile, hours, and contact details."
        />
        <LoadingState label="Loading settings…" />
      </div>
    )
  }

  return (
    <div className="owner-settings-page">
      <OwnerPageHeading
        eyebrow="SALON SETTINGS"
        title="Settings"
        description="Update your salon profile, hours, and contact details."
      />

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
          <h2>Opening hours</h2>
          <div className="owner-settings-card__grid">
            <div className="owner-modal__field">
              <label htmlFor="settings-open">Opening time</label>
              <input
                id="settings-open"
                name="openingTime"
                type="time"
                value={settings.openingTime}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    openingTime: event.target.value,
                  }))
                }
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-close">Closing time</label>
              <input
                id="settings-close"
                name="closingTime"
                type="time"
                value={settings.closingTime}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    closingTime: event.target.value,
                  }))
                }
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="settings-slot-interval">Slot interval</label>
              <select
                id="settings-slot-interval"
                name="slotInterval"
                value={settings.slotInterval}
                onChange={(event) =>
                  setSettings((current) => ({
                    ...current,
                    slotInterval: Number(event.target.value),
                  }))
                }
              >
                <option value="30">30 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <span className="owner-settings-card__label">Open days</span>
              <div className="owner-settings-days">
                {weekDays.map((day) => (
                  <label key={day}>
                    <input
                      type="checkbox"
                      checked={openDays.includes(day)}
                      onChange={() => toggleOpenDay(day)}
                    />
                    {day}
                  </label>
                ))}
              </div>
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <span className="owner-settings-card__label">
                Closed dates
              </span>
              <div className="owner-settings-calendar__toolbar">
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={monthOffset === 0}
                  onClick={() => setMonthOffset((offset) => offset - 1)}
                >
                  <ArrowLeft size={16} />
                </button>
                <strong>
                  {currentMonth.toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </strong>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={monthOffset === 11}
                  onClick={() => setMonthOffset((offset) => offset + 1)}
                >
                  <ArrowRight size={16} />
                </button>
              </div>
              <div className="owner-settings-calendar">
                {monthDays.map((date, index) => {
                  if (!date) {
                    return <span key={`blank-${index}`} />
                  }
                  const dateKey = toDateKey(date)
                  const isClosed = closedDates.includes(dateKey)
                  return (
                    <button
                      key={dateKey}
                      type="button"
                      className={
                        isClosed
                          ? 'owner-settings-calendar__date--closed'
                          : ''
                      }
                      aria-pressed={isClosed}
                      onClick={() => toggleClosedDate(dateKey)}
                    >
                      {date.getDate()}
                    </button>
                  )
                })}
              </div>
              <small className="owner-settings-calendar__hint">
                Click dates to mark them closed.
              </small>
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <span className="owner-settings-card__label">
                Available time slots
              </span>
              <div className="owner-settings-time-slots">
                <input
                  type="time"
                  value={timeSlotDraft}
                  onChange={(event) => setTimeSlotDraft(event.target.value)}
                  aria-label="New time slot"
                />
                <button type="button" onClick={addTimeSlot}>
                  Add slot
                </button>
              </div>
              <div className="owner-settings-time-slots__list">
                {timeSlots.map((time) => (
                  <span key={time}>
                    {time}
                    <button
                      type="button"
                      aria-label={`Remove ${time} slot`}
                      onClick={() =>
                        setTimeSlots((currentSlots) =>
                          currentSlots.filter((slot) => slot !== time),
                        )
                      }
                    >
                      <X size={16} />
                    </button>
                  </span>
                ))}
              </div>
              {timeSlots.length === 0 && (
                <small className="owner-settings-calendar__hint">
                  No custom slots added. Interval-generated slots are used.
                </small>
              )}
            </div>
            <div className="owner-modal__field owner-settings-card__wide">
              <label htmlFor="settings-blocked-times">
                Blocked times (HH:mm, comma separated)
              </label>
              <input
                id="settings-blocked-times"
                name="blockedTimes"
                defaultValue={settings.blockedTimes.join(', ')}
                placeholder="12:00, 15:00"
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
