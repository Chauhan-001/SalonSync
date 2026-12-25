import { useCallback, useEffect, useMemo, useState } from 'react'
import { Save, Trash2 } from 'lucide-react'
import './BillingPage.css'
import { apiRequest } from '../../../services/api.js'
import Button from '../../../components/ui/Button.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'

function BillingPage() {
  const [services, setServices] = useState([])
  const [products, setProducts] = useState([])
  const [settings, setSettings] = useState(null)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [items, setItems] = useState([])
  const [discountType, setDiscountType] = useState('none')
  const [discountValue, setDiscountValue] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/api/owner/services'),
      apiRequest('/api/owner/billing/products'),
      apiRequest('/api/owner/settings'),
    ])
      .then(([serviceResult, productResult, settingsResult]) => {
        if (!active) return
        setServices(serviceResult.services || [])
        setProducts(productResult.products || [])
        setSettings(settingsResult.settings || null)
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

  const gstSettings = settings || {}
  const taxPercentage = gstSettings.gstRate || 0
  const isGstRegistered = gstSettings.gstRegistered || false

  const billSummary = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0)

    let cgstAmount = 0
    let sgstAmount = 0
    let igstAmount = 0
    let totalGST = 0

    if (isGstRegistered && taxPercentage > 0) {
      items.forEach((item) => {
        const itemGST = item.total * (item.gstRate || taxPercentage) / 100
        if (item.taxType === 'inter') {
          igstAmount += itemGST
        } else {
          cgstAmount += itemGST / 2
          sgstAmount += itemGST / 2
        }
        totalGST += itemGST
      })
    }

    cgstAmount = Math.round(cgstAmount * 100) / 100
    sgstAmount = Math.round(sgstAmount * 100) / 100
    igstAmount = Math.round(igstAmount * 100) / 100
    totalGST = Math.round(totalGST * 100) / 100

    let discountAmount = 0
    const dv = Number(discountValue) || 0
    const subtotalWithTax = subtotal + totalGST
    if (discountType === 'percentage' && dv > 0) {
      discountAmount = subtotalWithTax * (dv / 100)
    } else if (discountType === 'flat' && dv > 0) {
      discountAmount = Math.min(dv, subtotalWithTax)
    }
    discountAmount = Math.round(discountAmount * 100) / 100

    const grandTotal = subtotalWithTax - discountAmount

    return {
      subtotal,
      cgstAmount,
      sgstAmount,
      igstAmount,
      totalGST,
      discountAmount,
      grandTotal,
    }
  }, [items, discountType, discountValue, isGstRegistered, taxPercentage])

  const addService = useCallback((service) => {
    setItems((current) => {
      const existing = current.find((i) => i.type === 'service' && i.itemId === service._id || service.id)
      if (existing) {
        return current.map((i) =>
          (i.type === 'service' && (i.itemId === service._id || i.itemId === service.id))
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unitPrice }
            : i,
        )
      }
      return [
        ...current,
        {
          type: 'service',
          itemId: service._id || service.id,
          name: service.name,
          quantity: 1,
          unitPrice: service.price,
          total: service.price,
          gstRate: service.gstRate || 0,
          pricingMode: service.pricingMode || 'inclusive',
        },
      ]
    })
  }, [])

  const addProduct = useCallback((product) => {
    setItems((current) => {
      const existing = current.find((i) => i.type === 'product' && i.itemId === product._id || product.id)
      if (existing) {
        return current.map((i) =>
          (i.type === 'product' && (i.itemId === product._id || i.itemId === product.id))
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unitPrice }
            : i,
        )
      }
      return [
        ...current,
        {
          type: 'product',
          itemId: product._id || product.id,
          name: product.name,
          quantity: 1,
          unitPrice: product.price,
          total: product.price,
          gstRate: product.gstRate || 0,
          pricingMode: product.pricingMode || 'inclusive',
        },
      ]
    })
  }, [])

  const updateItemQuantity = useCallback((index, quantity) => {
    const q = Math.max(1, Number(quantity) || 1)
    setItems((current) =>
      current.map((item, i) =>
        i === index ? { ...item, quantity: q, total: q * item.unitPrice } : item,
      ),
    )
  }, [])

  const removeItem = useCallback((index) => {
    setItems((current) => current.filter((_, i) => i !== index))
  }, [])

  const saveBill = useCallback(async (event) => {
    event.preventDefault()
    if (isSaving) return
    if (!customerName) {
      setError('Customer name is required.')
      return
    }
    if (items.length === 0) {
      setError('Please add at least one item.')
      return
    }

    setIsSaving(true)
    setError('')
    setSuccess('')

    try {
      await apiRequest('/api/owner/billing/bills', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerId: customerId || undefined,
          appointmentId: appointmentId || undefined,
          items,
          discountType,
          discountValue: discountValue || 0,
          paymentMethod,
          paymentStatus: 'paid',
        }),
      })
      setSuccess('Bill saved successfully.')
      setCustomerName('')
      setCustomerPhone('')
      setCustomerId('')
      setAppointmentId('')
      setItems([])
      setDiscountType('none')
      setDiscountValue('')
      setPaymentMethod('cash')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }, [customerName, customerPhone, customerId, appointmentId, items, discountType, discountValue, paymentMethod, isSaving])

  if (isLoading) {
    return <LoadingState label="Loading billing details…" />
  }

  return (
    <div className="billing-page">
      <div className="billing-header">
        <div className="billing-header__left">
          <h1>New Bill</h1>
          <p>Create an invoice for your customer.</p>
        </div>
        <div className="billing-header__right">
          <Button onClick={() => window.print()}>
            Print Invoice
          </Button>
        </div>
      </div>

      {error && <p className="billing-error">{error}</p>}
      {success && <p className="billing-success">{success}</p>}

      <div className="billing-layout">
        <div className="billing-left">
          <div className="billing-customer">
            <h2>Customer Details</h2>
            <form className="billing-customer__form" onSubmit={(e) => e.preventDefault()}>
              <div className="billing-field">
                <label>Customer Name <span className="billing-field__required">*</span></label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter customer name"
                />
              </div>
              <div className="billing-field">
                <label>Customer Phone</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone number"
                />
              </div>
            </form>
          </div>

          <div className="billing-add-items">
            <h2>Add Items</h2>
            <div className="billing-item-type">
              <h3>Services</h3>
              <div className="billing-service-list">
                {services.length > 0 ? (
                  services.map((service) => (
                    <label key={service._id || service.id} className="billing-service-item">
                      <input
                        type="checkbox"
                        onChange={() => addService(service)}
                      />
                      <span>{service.name}</span>
                      <span className="billing-service-item__price">₹{service.price}</span>
                    </label>
                  ))
                ) : (
                  <p className="billing-empty">No services available.</p>
                )}
              </div>
            </div>

            <div className="billing-item-type">
              <h3>Products</h3>
              <div className="billing-product-list">
                {products.length > 0 ? (
                  products.map((product) => (
                    <label key={product._id || product.id} className="billing-product-item">
                      <input
                        type="checkbox"
                        onChange={() => addProduct(product)}
                      />
                      <span>{product.name}</span>
                      <span className="billing-product-item__price">₹{product.price}</span>
                    </label>
                  ))
                ) : (
                  <p className="billing-empty">No products available.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="billing-right">
          <div className="billing-cart">
            <h2>Bill Items</h2>
            {items.length > 0 ? (
              <div className="billing-cart-items">
                {items.map((item, index) => (
                  <div key={index} className="billing-cart-item">
                    <div className="billing-cart-item__info">
                      <div className="billing-cart-item__name">{item.name}</div>
                      <div className="billing-cart-item__type">{item.type === 'service' ? 'Service' : 'Product'}</div>
                    </div>
                    <div className="billing-cart-item__controls">
                      <div className="billing-field">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItemQuantity(index, e.target.value)}
                          min="1"
                        />
                      </div>
                      <button
                        type="button"
                        className="billing-btn-remove"
                        onClick={() => removeItem(index)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="billing-cart-item__price">₹{item.total}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="billing-cart-empty">
                <span>No items added.</span>
              </div>
            )}
          </div>

          <div className="billing-discount">
            <h2>Discount</h2>
            <div className="billing-field">
              <label>Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
              >
                <option value="none">None</option>
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div className="billing-field">
              <label>Discount Value</label>
              <input
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="billing-payment">
            <h2>Payment</h2>
            <div className="billing-payment-options">
              {['cash', 'card', 'upi', 'other'].map((method) => (
                <label
                  key={method}
                  className={`billing-payment-option${paymentMethod === method ? ' billing-payment-option--selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />
                  <span>{method.charAt(0).toUpperCase() + method.slice(1)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="billing-summary">
            <div className="billing-summary-row">
              <span>Subtotal</span>
              <span>₹{billSummary.subtotal.toFixed(2)}</span>
            </div>
            {billSummary.cgstAmount > 0 && (
              <div className="billing-summary-row">
                <span>CGST</span>
                <span>₹{billSummary.cgstAmount.toFixed(2)}</span>
              </div>
            )}
            {billSummary.sgstAmount > 0 && (
              <div className="billing-summary-row">
                <span>SGST</span>
                <span>₹{billSummary.sgstAmount.toFixed(2)}</span>
              </div>
            )}
            {billSummary.igstAmount > 0 && (
              <div className="billing-summary-row">
                <span>IGST</span>
                <span>₹{billSummary.igstAmount.toFixed(2)}</span>
              </div>
            )}
            {billSummary.discountAmount > 0 && (
              <div className="billing-summary-row billing-summary-row--discount">
                <span>Discount</span>
                <span>-₹{billSummary.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="billing-summary-row billing-summary-row--total">
              <span>Grand Total</span>
              <span>₹{billSummary.grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="billing-actions">
            <Button
              type="submit"
              onClick={saveBill}
              disabled={isSaving || items.length === 0}
              className="billing-btn-save"
            >
              {isSaving ? 'Saving…' : (
                <>
                  <Save size={16} /> Save Bill
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BillingPage
