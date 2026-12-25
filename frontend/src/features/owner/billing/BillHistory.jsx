import { useCallback, useEffect, useMemo, useState } from 'react'
import { Filter, Clock } from 'lucide-react'
import './BillHistory.css'
import { apiRequest } from '../../../services/api.js'
import Button from '../../../components/ui/Button.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'

function BillHistory() {
  const [bills, setBills] = useState([])
  const [search, setSearch] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/api/owner/billing/bills')
      .then((result) => {
        if (!active) return
        setBills(result.bills || [])
        setIsLoading(false)
      })
      .catch((requestError) => {
        setError(requestError.message)
        setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    return bills.filter((bill) => {
      const matchesSearch = !search ||
        bill.customerName.toLowerCase().includes(search.toLowerCase()) ||
        bill.billNumber.toLowerCase().includes(search.toLowerCase())
      const matchesPaymentMethod = !paymentMethod || bill.paymentMethod === paymentMethod
      const matchesPaymentStatus = !paymentStatus || bill.paymentStatus === paymentStatus
      const matchesStartDate = !startDate || new Date(bill.issuedAt) >= new Date(startDate)
      const matchesEndDate = !endDate || new Date(bill.issuedAt) <= new Date(endDate)
      return matchesSearch && matchesPaymentMethod && matchesPaymentStatus && matchesStartDate && matchesEndDate
    })
  }, [bills, search, paymentMethod, paymentStatus, startDate, endDate])

  const totalRevenue = useMemo(() => {
    return filtered.reduce((sum, bill) => sum + bill.grandTotal, 0)
  }, [filtered])

  const applyFilters = useCallback(() => {
    // Filtered list is computed via useMemo, auto-updates on filter change
  }, [])

  return (
    <div className="bill-history-page">
      <div className="bill-history-header">
        <div className="bill-history-header__left">
          <h1>Bill History</h1>
          <p>View and manage all invoices.</p>
        </div>
        <div className="bill-history-header__right">
          <Button to="/owner/billing/new">
            <Clock size={16} /> New Bill
          </Button>
        </div>
      </div>

      {error && <p className="bill-history-error">{error}</p>}

      <div className="bill-history-filters">
        <div className="bill-history-filter-group">
          <div className="bill-history-filter">
            <label>Search</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Bill number or customer name"
            />
          </div>
          <div className="bill-history-filter">
            <label>Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="">All</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="bill-history-filter">
            <label>Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
            >
              <option value="">All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div className="bill-history-filter">
            <label>From Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="bill-history-filter">
            <label>To Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div className="bill-history-filter bill-history-filter--actions">
            <Button onClick={applyFilters}>
              <Filter size={16} /> Apply Filters
            </Button>
          </div>
        </div>
      </div>

      <div className="bill-history-summary">
        <div className="bill-history-stat">
          <span className="bill-history-stat__label">Total Bills</span>
          <span className="bill-history-stat__value">{filtered.length}</span>
        </div>
        <div className="bill-history-stat">
          <span className="bill-history-stat__label">Total Revenue</span>
          <span className="bill-history-stat__value">₹{totalRevenue.toFixed(2)}</span>
        </div>
      </div>

      <div className="bill-history-list">
        {isLoading ? (
          <LoadingState label="Loading bills…" skeleton />
        ) : filtered.length > 0 ? (
          <table className="bill-history-table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Taxable</th>
                <th>CGST</th>
                <th>SGST</th>
                <th>IGST</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((bill) => (
                <tr key={bill._id || bill.id}>
                  <td>
                    <span className="bill-history-bill-number">{bill.billNumber}</span>
                  </td>
                  <td>
                    <div className="bill-history-customer">
                      <span>{bill.customerName}</span>
                      {bill.customerPhone && <span className="bill-history-customer-phone">{bill.customerPhone}</span>}
                    </div>
                  </td>
                  <td>
                    <span>{new Date(bill.issuedAt).toLocaleDateString()}</span>
                  </td>
                  <td>
                    <span className="bill-history-amount">₹{bill.taxableAmount?.toFixed(2) || '0.00'}</span>
                  </td>
                  <td>
                    <span className="bill-history-amount">₹{bill.cgstAmount?.toFixed(2) || '0.00'}</span>
                  </td>
                  <td>
                    <span className="bill-history-amount">₹{bill.sgstAmount?.toFixed(2) || '0.00'}</span>
                  </td>
                  <td>
                    <span className="bill-history-amount">₹{bill.igstAmount?.toFixed(2) || '0.00'}</span>
                  </td>
                  <td>
                    <span className="bill-history-amount">₹{bill.grandTotal.toFixed(2)}</span>
                  </td>
                  <td>
                    <div className="bill-history-actions">
                      <Button
                        as="a"
                        href={`/owner/billing/${bill._id}/invoice`}
                        size="small"
                      >
                        Invoice
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="bill-history-empty">
            <span>🧾</span>
            <h2>No bills found</h2>
            <p>Create your first bill to get started.</p>
            <Button to="/owner/billing/new">
              <Clock size={16} /> Create Bill
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default BillHistory
