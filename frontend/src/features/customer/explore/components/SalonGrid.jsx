import SalonCard from '../../../../components/customer/SalonCard.jsx'

export default function SalonGrid({
  filteredSalons,
  favoriteIds,
  onSalonAction,
  onFavorite,
}) {
  return (
    <div className="explore-grid">
      {filteredSalons.map((salon) => (
        <SalonCard
          key={salon.name}
          salon={{
            ...salon,
            initial: salon.name.charAt(0),
            price: salon.services[0]
              ? `From ₹${salon.services[0].price}`
              : 'No services',
            rating: salon.rating || '4.9',
            color: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
          }}
          onAction={() => onSalonAction(salon)}
          favoriteActionLabel={
            favoriteIds.has(salon.ownerId)
              ? 'Saved'
              : 'Save'
          }
          onFavorite={() => onFavorite(salon)}
        />
      ))}
    </div>
  )
}
