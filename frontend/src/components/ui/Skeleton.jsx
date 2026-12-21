export function Skeleton({ width = '100%', height = '20px', borderRadius = '4px' }) {
  return (
    <div
      className="skeleton"
      style={{ width, height, borderRadius }}
    />
  )
}

export function SkeletonText({ count = 3, lastWidth = '60%' }) {
  return (
    <div className="skeleton-text">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="skeleton-line"
          style={{ width: i === count - 1 ? lastWidth : '100%' }}
        />
      ))}
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-skeleton-image" />
      <div className="skeleton-text">
        <div className="skeleton-line" style={{ width: '70%', height: '18px' }} />
        <div className="skeleton-line" style={{ width: '50%', height: '14px', marginTop: '8px' }} />
        <div className="skeleton-line" style={{ width: '40%', height: '14px', marginTop: '6px' }} />
      </div>
    </div>
  )
}

export function SkeletonList({ count = 5 }) {
  return (
    <div className="skeleton-list">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="skeleton-item">
          <div className="skeleton-avatar" />
          <div className="skeleton-text">
            <div className="skeleton-line" style={{ width: '80%', height: '16px' }} />
            <div className="skeleton-line" style={{ width: '60%', height: '14px', marginTop: '6px' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function SkeletonModal({ width = '500px' }) {
  return (
    <div className="skeleton-modal-backdrop">
      <div className="skeleton-modal" style={{ width }}>
        <div className="skeleton-header">
          <div className="skeleton-line" style={{ width: '60%', height: '20px' }} />
          <div className="skeleton-line" style={{ width: '40%', height: '14px', marginTop: '8px' }} />
        </div>
        <div className="skeleton-body">
          <div className="skeleton-line" style={{ width: '100%', height: '18px' }} />
          <div className="skeleton-line" style={{ width: '70%', height: '16px', marginTop: '12px' }} />
          <div className="skeleton-line" style={{ width: '90%', height: '16px', marginTop: '8px' }} />
          <div className="skeleton-line" style={{ width: '50%', height: '16px', marginTop: '8px' }} />
        </div>
      </div>
    </div>
  )
}
