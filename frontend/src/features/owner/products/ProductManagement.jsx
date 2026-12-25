import { useCallback, useEffect, useState } from 'react'
import { Package } from 'lucide-react'
import './Products.css'
import OwnerPageHeading from '../components/OwnerPageHeading.jsx'
import OwnerModal from '../components/OwnerModal.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'

function ProductManagement() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(null)

  useEffect(() => {
    let active = true
    apiRequest('/api/owner/billing/products')
      .then((result) => {
        if (active) setProducts(result.products || [])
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

  const openAddProduct = useCallback(() => {
    setEditingProduct(null)
    setShowForm(true)
  }, [])

  const openEditProduct = useCallback((product) => {
    setEditingProduct(product)
    setShowForm(true)
  }, [])

  const saveProduct = useCallback(async (event) => {
    event.preventDefault()
    if (isSaving) return
    const form = new FormData(event.currentTarget)
    const values = {
      name: form.get('name'),
      category: form.get('category'),
      sku: form.get('sku'),
      price: Number(form.get('price')),
      hsnCode: form.get('hsnCode') || '',
      gstRate: Number(form.get('gstRate')) || 0,
      pricingMode: form.get('pricingMode') || 'inclusive',
    }

    // Client-side validation
    const nextErrors = {}
    if (!values.name || !values.name.trim()) nextErrors.name = 'Product name is required.'
    if (!values.category) nextErrors.category = 'Please select a category.'
    if (!values.price || isNaN(values.price) || values.price <= 0) nextErrors.price = 'Enter a valid price.'
    if (Object.keys(nextErrors).length > 0) {
      setError(Object.values(nextErrors)[0])
      return
    }

    setIsSaving(true)
    setError('')

    try {
      if (editingProduct) {
        await apiRequest(`/api/owner/billing/products/${editingProduct._id || editingProduct.id}`, {
          method: 'PATCH',
          body: JSON.stringify(values),
        })
      } else {
        await apiRequest('/api/owner/billing/products', {
          method: 'POST',
          body: JSON.stringify(values),
        })
      }
      setShowForm(false)
      setEditingProduct(null)
      setError('')
      const result = await apiRequest('/api/owner/billing/products')
      setProducts(result.products || [])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }, [editingProduct, isSaving])

  const toggleProductActive = useCallback(async (id, currentActive) => {
    setIsDeleting(id)
    setError('')
    try {
      await apiRequest(`/api/owner/billing/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !currentActive }),
      })
      setProducts((current) =>
        current.map((item) =>
          (item._id || item.id) === id ? { ...item, active: !currentActive } : item,
        ),
      )
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsDeleting(null)
    }
  }, [])

  return (
    <div className="owner-products-page">
      <OwnerPageHeading
        eyebrow="PRODUCT MANAGEMENT"
        title="Products"
        description="Manage salon retail products for billing."
        actionLabel="Add product"
        onAction={openAddProduct}
      />
      {error && <p className="owner-products-error">{error}</p>}

      <section className="owner-products-grid" aria-live="polite">
        {isLoading ? (
          <LoadingState label="Loading products…" skeleton />
        ) : products.length > 0 ? (
          products.map((item) => (
            <article key={item._id || item.id} className="owner-product-card">
              <div className="owner-product-card__top">
                <div className="owner-product-card__avatar" aria-hidden="true">
                  {item.name.charAt(0).toUpperCase()}
                </div>
                <span
                  className={`owner-product-card__status${item.active ? ' owner-product-card__status--active' : ''}`}
                >
                  {item.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <h3>{item.name}</h3>
              <p className="owner-product-card__category">{item.category}</p>
              {item.sku && <p className="owner-product-card__sku">SKU: {item.sku}</p>}
              <p className="owner-product-card__price">₹{item.price}</p>
              {item.gstRate > 0 && (
                <span className="owner-product-card__gst">GST {item.gstRate}%</span>
              )}
              <div className="owner-product-card__actions">
                <button type="button" onClick={() => openEditProduct(item)}>
                  Edit
                </button>
                <button
                  type="button"
                  disabled={isDeleting === (item._id || item.id)}
                  onClick={() => toggleProductActive(item._id || item.id, item.active)}
                >
                  {isDeleting === (item._id || item.id)
                    ? 'Processing…'
                    : item.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="owner-products-empty">
            <span className="owner-products-empty__icon" aria-hidden="true">
              <Package size={24} />
            </span>
            <h2>No products yet</h2>
            <p>Add your first retail product for billing.</p>
            <button type="button" onClick={openAddProduct}>
              Add product
            </button>
          </div>
        )}
      </section>

      {showForm && (
        <OwnerModal
          title={editingProduct ? 'Edit product' : 'Add product'}
          subtitle="Set the details for your salon retail product."
          onClose={() => setShowForm(false)}
        >
          <form className="owner-modal__form" onSubmit={saveProduct}>
            {error && <p className="owner-modal__error">{error}</p>}
            <div className="owner-modal__field">
              <label htmlFor="product-name">Product name</label>
              <input
                id="product-name"
                name="name"
                defaultValue={editingProduct?.name || ''}
                required
              />
              {error && error.startsWith('Product name') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="product-category">Category</label>
              <input
                id="product-category"
                name="category"
                defaultValue={editingProduct?.category || ''}
                placeholder="e.g., Hair Care, Skin Care"
                required
              />
              {error && error.startsWith('Please select a category') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="product-sku">SKU (optional)</label>
              <input
                id="product-sku"
                name="sku"
                type="text"
                defaultValue={editingProduct?.sku || ''}
                placeholder="SKU code"
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="product-price">Price (₹)</label>
              <input
                id="product-price"
                name="price"
                type="number"
                min="0"
                defaultValue={editingProduct?.price || ''}
                required
              />
              {error && error.startsWith('Enter a valid price') && (
                <p className="owner-modal__field-error">{error}</p>
              )}
            </div>
            <div className="owner-modal__field">
              <label htmlFor="product-hsn-code">HSN Code</label>
              <input
                id="product-hsn-code"
                name="hsnCode"
                type="text"
                defaultValue={editingProduct?.hsnCode || ''}
                placeholder="e.g., 3005"
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="product-gst-rate">GST Rate (%)</label>
              <input
                id="product-gst-rate"
                name="gstRate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                defaultValue={editingProduct?.gstRate || ''}
                required
              />
            </div>
            <div className="owner-modal__field">
              <label htmlFor="product-pricing-mode">Pricing Mode</label>
              <select
                id="product-pricing-mode"
                name="pricingMode"
                defaultValue={editingProduct?.pricingMode || 'inclusive'}
              >
                <option value="inclusive">Inclusive of GST</option>
                <option value="exclusive">Exclusive of GST</option>
                <option value="none">No GST</option>
              </select>
              <small className="owner-settings-calendar__hint">
                Default pricing mode for this product
              </small>
            </div>
            <div className="owner-modal__actions">
              <button type="button" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving…' : editingProduct ? 'Save changes' : 'Add product'}
              </button>
            </div>
          </form>
        </OwnerModal>
      )}
    </div>
  )
}

export default ProductManagement
