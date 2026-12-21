export default function ServiceSelection({
  services,
  selectedServiceIds,
  toggleService,
  setDetailService,
}) {
  return (
    <section
      className="booking-section"
      aria-labelledby="choose-services-heading"
    >
      <h2 className="booking-section__heading" id="choose-services-heading">
        1. Choose your services
      </h2>
      <div className="booking-services">
        {services.map((item) => (
          <article
            key={item.id}
            className={`booking-service${selectedServiceIds.includes(item.id) ? ' booking-service--selected' : ''}`}
          >
            <div
              className="booking-service__visual"
              style={{ background: item.mediaColor }}
              aria-hidden="true"
            >
              <span>{item.mediaLabel}</span>
            </div>
            <div className="booking-service__content">
              <div className="booking-service__heading">
                <div>
                  <strong>{item.name}</strong>
                  <small>{item.duration}</small>
                </div>
                <b>₹{item.price}</b>
              </div>
              <p>{item.shortDescription}</p>
              <div className="booking-service__actions">
                <label>
                  <input
                    type="checkbox"
                    name="service"
                    value={item.id}
                    checked={selectedServiceIds.includes(item.id)}
                    onChange={() => toggleService(item.id)}
                    aria-label={
                      selectedServiceIds.includes(item.id)
                        ? `Remove ${item.name}`
                        : `Add ${item.name}`
                    }
                  />
                  {selectedServiceIds.includes(item.id)
                    ? 'Added'
                    : 'Add service'}
                </label>
                <button type="button" onClick={() => setDetailService(item)}>
                  View details
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
