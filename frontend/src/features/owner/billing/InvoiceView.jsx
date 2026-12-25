import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useParams } from 'react-router-dom'
import './InvoiceView.css'
import { apiRequest } from '../../../services/api.js'
import Button from '../../../components/ui/Button.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'

function InvoiceView() {
  const { billId } = useParams()
  const [bill, setBill] = useState(null)
  const [salon, setSalon] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    if (!billId) {
      setTimeout(() => {
        if (active) {
          setError('Bill ID not provided.')
          setIsLoading(false)
        }
      }, 0)
      return
    }

    Promise.all([
      apiRequest(`/api/owner/billing/bills/${billId}`),
      apiRequest(`/api/owner/billing/bills/${billId}/invoice`),
    ])
      .then(([billResult, invoiceResult]) => {
        if (!active) return
        setBill(billResult.bill)
        setSalon(invoiceResult.salon)
        setIsLoading(false)
      })
      .catch((requestError) => {
        setError(requestError.message)
        setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [billId])

  useEffect(() => {
    if (bill && !isLoading) {
      window.print()
    }
  }, [bill, isLoading])

  if (isLoading) {
    return (
      <LoadingState label="Loading invoice…" />
    )
  }

  if (error) {
    return (
      <div className="invoice-error">
        <h2>Error</h2>
        <p>{error}</p>
        <Button to="/owner/billing/history">Back to Bills</Button>
      </div>
    )
  }

  return (
    <div className="invoice-view">
      <div className="invoice-header">
        <Button
          as="a"
          href="/owner/billing/history"
          size="small"
        >
          <ArrowLeft size={16} /> Back to Bills
        </Button>
        <Button onClick={() => window.print()}>
          Print
        </Button>
      </div>

      <div className="invoice-document">
        <div className="invoice-header-content">
          <div className="invoice-salon">
            <h1>{salon?.name || 'My Salon'}</h1>
            <p>{salon?.address || ''}</p>
            <p>{salon?.phone || ''}</p>
            {salon?.gstIN && <p><strong>GSTIN:</strong> {salon.gstIN}</p>}
          </div>
          <div className="invoice-meta">
            <h2>INVOICE</h2>
            <p><strong>Bill #:</strong> {bill.billNumber}</p>
            <p><strong>Date:</strong> {new Date(bill.issuedAt).toLocaleDateString()}</p>
            <p><strong>Payment:</strong> {bill.paymentMethod.charAt(0).toUpperCase() + bill.paymentMethod.slice(1)}</p>
            <p><strong>Status:</strong> {bill.paymentStatus}</p>
          </div>
        </div>

        <div className="invoice-customer">
          <h3>Customer</h3>
          <p><strong>Name:</strong> {bill.customerName}</p>
          {bill.customerPhone && <p><strong>Phone:</strong> {bill.customerPhone}</p>}
          {bill.appointmentId && <p><strong>Appointment:</strong> {bill.appointmentId}</p>}
        </div>

        <div className="invoice-items">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Type</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>GST%</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.name}</td>
                  <td>{item.type === 'service' ? 'Service' : 'Product'}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.unitPrice.toFixed(2)}</td>
                  <td>{item.gstRate || 0}%</td>
                  <td>₹{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="invoice-totals">
          <div className="invoice-total-row">
            <span>Taxable Amount</span>
            <span>₹{bill.taxableAmount?.toFixed(2) || bill.subtotal.toFixed(2)}</span>
          </div>
          {bill.cgstAmount > 0 && (
            <div className="invoice-total-row">
              <span>CGST</span>
              <span>₹{bill.cgstAmount.toFixed(2)}</span>
            </div>
          )}
          {bill.sgstAmount > 0 && (
            <div className="invoice-total-row">
              <span>SGST</span>
              <span>₹{bill.sgstAmount.toFixed(2)}</span>
            </div>
          )}
          {bill.igstAmount > 0 && (
            <div className="invoice-total-row">
              <span>IGST</span>
              <span>₹{bill.igstAmount.toFixed(2)}</span>
            </div>
          )}
          {bill.discountAmount > 0 && (
            <div className="invoice-total-row invoice-total-row--discount">
              <span>Discount</span>
              <span>-₹{bill.discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="invoice-total-row invoice-total-row--grand">
            <span>Grand Total</span>
            <span>₹{bill.grandTotal.toFixed(2)}</span>
          </div>
        </div>

        <div className="invoice-footer">
          <p>Thank you for your business!</p>
        </div>
      </div>
    </div>
  )
}

export default InvoiceView
