import './LoadingState.css'

export default function LoadingState({
  label = 'Loading…',
  skeleton = false,
  rows = 4,
  compact = false,
}) {
  return (
    <div
      className={`loading-state${compact ? ' loading-state--compact' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="loading-state__spinner" aria-hidden="true" />
      <span className="loading-state__label">{label}</span>
      {skeleton && (
        <div className="loading-state__rows" aria-hidden="true">
          {[...Array(rows)].map((_, index) => (
            <div className="loading-state__row" key={index}>
              <div className="loading-state__avatar" />
              <div className="loading-state__lines">
                <div className="loading-state__bar" style={{ width: '62%' }} />
                <div className="loading-state__bar" style={{ width: '38%' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
