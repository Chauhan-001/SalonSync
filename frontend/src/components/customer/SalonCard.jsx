import { memo } from 'react'

function SalonCard({
  salon,
  actionLabel = 'View salon',
  onAction,
  favoriteActionLabel,
  onFavorite,
}) {
  return (
    <article className="salon-card">
      <div
        className="salon-card__visual"
        style={{ background: salon.color }}
        aria-hidden="true"
      >
        <span>{salon.initial}</span>
      </div>
      <div className="salon-card__content">
        <div className="salon-card__title">
          <h3>{salon.name}</h3>
          <span>★ {salon.rating}</span>
        </div>
        <p>{salon.location}</p>
        <div className="salon-card__footer">
          <span>{salon.price}</span>
          <div className="salon-card__actions">
            {favoriteActionLabel && (
              <button type="button" onClick={onFavorite}>
                {favoriteActionLabel}
              </button>
            )}
            <button type="button" onClick={onAction}>
              {actionLabel}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

export default memo(SalonCard)
