export default function CategoryFilters({
  categories,
  category,
  setCategory,
}) {
  return (
    <div className="explore-categories" aria-label="Service categories">
      {categories.map((item) => (
        <button
          key={item}
          className={category === item ? 'explore-category--active' : ''}
          type="button"
          aria-pressed={category === item}
          onClick={() => setCategory(item)}
        >
          {item}
        </button>
      ))}
    </div>
  )
}
