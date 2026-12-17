import { memo } from 'react'

function StatCard({ label, value, note, icon }) {
  return (
    <article className="owner-stat-card">
      <div className="owner-stat-card__icon" aria-hidden="true">
        {icon}
      </div>
      <p>{label}</p>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

export default memo(StatCard)
