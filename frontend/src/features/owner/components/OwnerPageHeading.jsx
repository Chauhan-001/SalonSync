import { Plus } from 'lucide-react'
import './OwnerPageHeading.css'

function OwnerPageHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <section className="owner-page-heading">
      <div>
        <p>{eyebrow}</p>
        <h1>{title}</h1>
        <span>{description}</span>
      </div>
      {actionLabel && (
        <button type="button" onClick={onAction}>
          <Plus size={16} /> {actionLabel}
        </button>
      )}
    </section>
  )
}

export default OwnerPageHeading
