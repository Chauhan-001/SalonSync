import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Heart } from 'lucide-react'
import './Reviews.css'
import Button from '../../../components/ui/Button.jsx'
import LoadingState from '../../../components/ui/LoadingState.jsx'
import { apiRequest } from '../../../services/api.js'

function CustomerReviews() {
  const { salonId } = useParams()
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0
    return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
  }, [reviews])

  useEffect(() => {
    let active = true
    apiRequest(`/api/customer/salons/${salonId}/reviews`)
      .then((result) => {
        if (!active) return
        setReviews(result.reviews || [])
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
  }, [salonId])

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault()
    if (submitting || !rating) return

    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      await apiRequest(`/api/customer/salons/${salonId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ rating, comment, appointmentId: '' }),
      })
      setSuccess('Review submitted successfully.')
      setRating(0)
      setComment('')
      setSubmitting(false)
      setSuccess('')
      setTimeout(() => {
        apiRequest(`/api/customer/salons/${salonId}/reviews`)
          .then((result) => {
            setReviews(result.reviews || [])
          })
      }, 1000)
    } catch (requestError) {
      setError(requestError.message)
      setSubmitting(false)
    }
  }, [salonId, rating, comment, submitting])

  return (
    <div className="reviews-page">
      <section className="reviews-heading">
        <p className="customer-eyebrow">REVIEWS</p>
        <h1>Customer Reviews</h1>
        <p>Share your experience and help others discover great salons.</p>
      </section>
      {error && <p className="reviews-error">{error}</p>}
      {success && <p className="reviews-success">{success}</p>}

      {isLoading ? (
        <LoadingState label="Loading reviews…" skeleton />
      ) : (
        <>
      <section className="reviews-summary">
        <div className="reviews-summary__rating">
          <span className="reviews-summary__average">{averageRating}</span>
          <span className="reviews-summary__star">★</span>
          <span className="reviews-summary__count">{reviews.length} reviews</span>
        </div>
        <div className="reviews-summary__breakdown">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((r) => r.rating === star).length
            const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0
            return (
              <div key={star} className="reviews-breakdown__row">
                <span className="reviews-breakdown__star">{star}</span>
                <div className="reviews-breakdown__bar">
                  <div
                    className="reviews-breakdown__fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="reviews-breakdown__count">{count}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="reviews-add">
        <h2>Add your review</h2>
        <form onSubmit={handleSubmit} className="reviews-add__form">
          <div className="reviews-add__rating">
            <span>Rating</span>
            <div className="reviews-add__stars">
              {[5, 4, 3, 2, 1].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={rating >= star ? 'reviews-add__star--active' : ''}
                  aria-label={`${star} stars`}
                  onClick={() => setRating(star)}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <div className="reviews-add__comment">
            <textarea
              placeholder="Share your experience…"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
            />
          </div>
          <Button type="submit" disabled={submitting || !rating}>
            {submitting ? 'Submitting…' : 'Submit review'}
          </Button>
        </form>
      </section>

      <section className="reviews-list">
        <h2>All reviews</h2>
        {reviews.length > 0 ? (
          <div className="reviews-list__items">
            {reviews.map((review) => (
              <div key={review._id || review.id} className="reviews-list__item">
                <div className="reviews-list__item__header">
                  <span className="reviews-list__item__name">
                    {review.customerId?.name || 'Anonymous'}
                  </span>
                  <div className="reviews-list__item__stars">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={s <= review.rating ? 'reviews-list__item__star--active' : ''}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                {review.comment && (
                  <p className="reviews-list__item__comment">{review.comment}</p>
                )}
                <span className="reviews-list__item__date">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="reviews-empty">
            <span aria-hidden="true"><Heart size={32} /></span>
            <h2>No reviews yet</h2>
            <p>Be the first to share your experience.</p>
          </div>
        )}
      </section>
        </>
      )}
    </div>
  )
}

export default CustomerReviews
