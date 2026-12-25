import { useCallback, useState } from 'react'
import { UserPlus } from 'lucide-react'
import './OwnerStaff.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import OwnerModal from '../components/OwnerModal.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'
import { useApi } from '../../../hooks/useApi.js'

const staffRoles = [
  { value: 'stylist', label: 'Stylist' },
  { value: 'therapist', label: 'Therapist' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'manager', label: 'Manager' },
]

function OwnerStaff() {
  const { data: staffData, isLoading, refetch: refetchStaff } = useApi(
    async () => {
      const result = await apiRequest('/api/owner/staff')
      return result.staff || []
    },
    []
  )

  const staff = staffData || []
  const [historyStaff, setHistoryStaff] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingStaff, setEditingStaff] = useState(null)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isProcessing, setIsProcessing] = useState(null)

  const openAddStaff = useCallback(() => {
    setEditingStaff(null)
    setShowForm(true)
  }, [])

  const openEditStaff = useCallback((item) => {
    setEditingStaff(item)
    setShowForm(true)
  }, [])

  const saveStaff = useCallback(async (event) => {
    event.preventDefault()
    if (isSaving) return
    const form = new FormData(event.currentTarget)
    const values = {
      name: form.get('name'),
      email: form.get('email'),
      phone: form.get('phone'),
      role: form.get('role'),
    }

    // Client-side validation
    const nextErrors = {}
    if (!values.name || !values.name.trim()) nextErrors.name = 'Staff name is required.'
    if (!values.email || !values.email.trim()) nextErrors.email = 'Email address is required.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!values.role) nextErrors.role = 'Please select a role.'
    if (Object.keys(nextErrors).length > 0) {
      setError(Object.values(nextErrors)[0])
      return
    }

    setIsSaving(true)
    setError('')

    try {
      if (editingStaff) {
        await apiRequest(`/api/owner/staff/${editingStaff._id || editingStaff.id}`, {
          method: 'PATCH',
          body: JSON.stringify(values),
        })
      } else {
        await apiRequest('/api/owner/staff', {
          method: 'POST',
          body: JSON.stringify(values),
        })
      }
      setShowForm(false)
      setEditingStaff(null)
      setError('')
      await refetchStaff()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }, [editingStaff, isSaving, refetchStaff])

  const toggleActive = useCallback(async (id, currentActive) => {
    setIsProcessing(id)
    setError('')
    try {
      await apiRequest(`/api/owner/staff/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !currentActive }),
      })
      await refetchStaff()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsProcessing(null)
    }
  }, [refetchStaff])

  const deleteStaff = useCallback(async (id) => {
    if (!window.confirm('Move this staff member to history?')) return
    setIsProcessing(id)
    setError('')
    try {
      await apiRequest(`/api/owner/staff/${id}`, {
        method: 'DELETE',
      })
      await refetchStaff()
      const historyResult = await apiRequest('/api/owner/staff/history')
      setHistoryStaff(historyResult.staff || [])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsProcessing(null)
    }
  }, [refetchStaff])

  const restoreStaff = useCallback(async (id) => {
    setIsProcessing(id)
    setError('')
    try {
      await apiRequest(`/api/owner/staff/${id}/restore`, {
        method: 'PATCH',
      })
      setHistoryStaff((current) =>
        current.filter((item) => (item._id || item.id) !== id),
      )
      await refetchStaff()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsProcessing(null)
    }
  }, [refetchStaff])

  const permanentDeleteStaff = useCallback(async (id) => {
    if (!window.confirm('Permanently delete this staff member? This cannot be undone.')) return
    setIsProcessing(id)
    setError('')
    try {
      await apiRequest(`/api/owner/staff/${id}/permanent`, {
        method: 'DELETE',
      })
      await refetchStaff()
      setHistoryStaff((current) =>
        current.filter((item) => (item._id || item.id) !== id),
      )
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsProcessing(null)
    }
  }, [refetchStaff])

  return (
    <div className="owner-staff-page">
      <OwnerPageHeading
        eyebrow="STAFF MANAGEMENT"
        title="Team Members"
        description="Manage your salon staff and their roles."
        actionLabel="Add staff member"
        onAction={openAddStaff}
      />
      {error && <p className="owner-staff-error">{error}</p>}

      <section className="owner-staff-grid" aria-live="polite">
        <div className="owner-staff-section">
          <h2>Active Staff</h2>
          {isLoading ? (
            <LoadingState label="Loading staff…" skeleton />
          ) : staff.length > 0 ? (
            <div className="owner-staff-grid__list">
              {staff.map((item) => (
                <article key={item._id || item.id} className="owner-staff-card">
                  <div className="owner-staff-card__top">
                    <div className="owner-staff-card__avatar" aria-hidden="true">
                      {item.name.charAt(0).toUpperCase()}
                    </div>
                    <span
                      className={`owner-staff-card__status${item.active ? ' owner-staff-card__status--active' : ''}`}
                    >
                      {item.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <h3>{item.name}</h3>
                  <p className="owner-staff-card__role">{item.role}</p>
                  {item.email && (
                    <p className="owner-staff-card__email">{item.email}</p>
                  )}
                  {item.phone && (
                    <p className="owner-staff-card__phone">{item.phone}</p>
                  )}
                  <div className="owner-staff-card__actions">
                    <button type="button" onClick={() => openEditStaff(item)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing === (item._id || item.id)}
                      onClick={() => toggleActive(item._id || item.id, item.active)}
                    >
                      {isProcessing === (item._id || item.id)
                        ? 'Processing…'
                        : item.active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing === (item._id || item.id)}
                      onClick={() => deleteStaff(item._id || item.id)}
                    >
                      {isProcessing === (item._id || item.id)
                        ? 'Processing…'
                        : 'Move to History'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="owner-staff-empty">
              <span aria-hidden="true"><UserPlus size={24} /></span>
              <h2>No active staff</h2>
              <p>Add your first team member to get started.</p>
              <button type="button" onClick={openAddStaff}>
                Add staff member
              </button>
            </div>
          )}
        </div>

        {historyStaff.length > 0 && (
          <div className="owner-staff-section owner-staff-section--history">
            <h2>Staff History</h2>

            <div className="owner-staff-grid__list">
              {historyStaff.map((item) => (
                <article
                  key={item._id || item.id}
                  className="owner-staff-card owner-staff-card--history"
                >
                  <div className="owner-staff-card__top">
                    <div className="owner-staff-card__avatar" aria-hidden="true">
                      {item.name.charAt(0).toUpperCase()}
                    </div>

                    <span className="owner-staff-card__status owner-staff-card__status--inactive">
                      Deleted
                    </span>
                  </div>

                  <h3>{item.name}</h3>
                  <p className="owner-staff-card__role">{item.role}</p>

                  {item.email && (
                    <p className="owner-staff-card__email">{item.email}</p>
                  )}

                  <div className="owner-staff-card__actions">
                    <button
                      type="button"
                      disabled={isProcessing === (item._id || item.id)}
                      onClick={() => restoreStaff(item._id || item.id)}
                    >
                      {isProcessing === (item._id || item.id)
                        ? 'Processing…'
                        : 'Restore'}
                    </button>

                    <button
                      type="button"
                      disabled={isProcessing === (item._id || item.id)}
                      onClick={() => permanentDeleteStaff(item._id || item.id)}
                    >
                      {isProcessing === (item._id || item.id)
                        ? 'Processing…'
                        : 'Delete Permanently'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {showForm && (
        <OwnerModal
          title={editingStaff ? 'Edit staff member' : 'Add staff member'}
          subtitle="Set the details for your team member."
          onClose={() => setShowForm(false)}
        >
          <form className="owner-modal__form" onSubmit={saveStaff}>
            {error && <p className="owner-modal__error">{error}</p>}
            <div className="owner-modal__field">
              <label htmlFor="staff-name">Staff name</label>
              <input
                id="staff-name"
                name="name"
                defaultValue={editingStaff?.name || ''}
                required
              />
              {error && error.startsWith('Staff name') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="staff-email">Email address</label>
              <input
                id="staff-email"
                name="email"
                type="email"
                defaultValue={editingStaff?.email || ''}
              />
              {error && error.startsWith('Email') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="staff-phone">Phone number</label>
              <input
                id="staff-phone"
                name="phone"
                type="tel"
                defaultValue={editingStaff?.phone || ''}
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="staff-role">Role</label>
              <select id="staff-role" name="role" defaultValue={editingStaff?.role || 'stylist'}>
                {staffRoles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
              {error && error.startsWith('Please select') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__actions">
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving…' : editingStaff ? 'Save changes' : 'Add staff'}
              </button>
            </div>
          </form>
        </OwnerModal>
      )}
    </div>
  )
}

export default OwnerStaff
