import { useCallback, useDeferredValue, useEffect, useState } from 'react'
import { Search, Circle } from 'lucide-react'
import './OwnerCustomers.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import OwnerModal from '../components/OwnerModal.jsx'
import { apiRequest } from '../../../services/api.js'

function OwnerCustomers() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [customers, setCustomers] = useState([])
  const [showAddCustomer, setShowAddCustomer] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [error, setError] = useState('')
  const normalizedQuery = deferredQuery.trim().toLowerCase()
  const filteredCustomers = customers.filter(
    (customer) =>
      !normalizedQuery ||
      customer.name.toLowerCase().includes(normalizedQuery) ||
      customer.email.toLowerCase().includes(normalizedQuery),
  )

  useEffect(() => {
    let active = true
    apiRequest('/api/owner/customers')
      .then((result) => {
        if (active) setCustomers(result.customers)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => {
      active = false
    }
  }, [])

  const addCustomer = useCallback(async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    try {
      const result = await apiRequest('/api/owner/customers', {
        method: 'POST',
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          phone: form.get('phone'),
        }),
      })
      setCustomers((currentCustomers) => [result.customer, ...currentCustomers])
      setShowAddCustomer(false)
      setError('')
    } catch (requestError) {
      setError(requestError.message)
    }
  }, [])

  return (
    <div className="owner-customers-page">
      <OwnerPageHeading
        eyebrow="CUSTOMER DIRECTORY"
        title="Customers"
        description="Review customer activity and booking history."
        actionLabel="Add customer"
        onAction={() => setShowAddCustomer(true)}
      />
      {error && <p className="owner-customers-error">{error}</p>}

      <label className="owner-customer-search">
        <span aria-hidden="true"><Search size={16} /></span>
        <span className="sr-only">Search customers</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or email"
        />
      </label>

      <section className="owner-customer-list" aria-live="polite">
        <div className="owner-customer-list__header">
          <span>Customer</span>
          <span>Visits</span>
          <span>Total spent</span>
          <span>Last visit</span>
          <span />
        </div>

        {filteredCustomers.map((customer) => (
          <article className="owner-customer-row" key={customer.id}>
            <div className="owner-customer-row__profile">
              <div aria-hidden="true">
                {customer.name.charAt(0).toUpperCase()}
              </div>
              <span>
                <strong>{customer.name}</strong>
                <small>{customer.email}</small>
              </span>
            </div>
            <strong>{customer.visits}</strong>
            <strong>₹{customer.spent.toLocaleString('en-IN')}</strong>
            <span>{customer.lastVisit}</span>
            <button
              type="button"
              onClick={() => setSelectedCustomer(customer)}
            >
              View profile
            </button>
          </article>
        ))}

        {filteredCustomers.length === 0 && (
          <div className="owner-customer-empty">
            <span aria-hidden="true"><Circle size={24} /></span>
            <h2>No customers found</h2>
            <p>Try a different name or email address.</p>
          </div>
        )}
      </section>

      {showAddCustomer && (
        <OwnerModal
          title="Add customer"
          subtitle="Create a customer profile for your salon."
          onClose={() => setShowAddCustomer(false)}
        >
          <form className="owner-modal__form" onSubmit={addCustomer}>
            <div className="owner-modal__field">
              <label htmlFor="customer-name">Customer name</label>
              <input id="customer-name" name="name" required />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="customer-email">Email address</label>
              <input id="customer-email" name="email" type="email" required />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="customer-phone">Phone number</label>
              <input id="customer-phone" name="phone" type="tel" />
            </div>
            <div className="owner-modal__actions">
              <button type="button" onClick={() => setShowAddCustomer(false)}>
                Cancel
              </button>
              <button type="submit">Add customer</button>
            </div>
          </form>
        </OwnerModal>
      )}

      {selectedCustomer && (
        <OwnerModal
          title={selectedCustomer.name}
          subtitle="Customer profile and activity."
          onClose={() => setSelectedCustomer(null)}
        >
          <dl className="owner-modal__details">
            <div><dt>Email</dt><dd>{selectedCustomer.email}</dd></div>
            <div><dt>Visits</dt><dd>{selectedCustomer.visits}</dd></div>
            <div><dt>Total spent</dt><dd>{selectedCustomer.spent}</dd></div>
            <div><dt>Last visit</dt><dd>{selectedCustomer.lastVisit}</dd></div>
          </dl>
        </OwnerModal>
      )}
    </div>
  )
}

export default OwnerCustomers
