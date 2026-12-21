import { Search } from 'lucide-react'

export default function SearchBar({
  query,
  onSearchChange,
}) {
  return (
    <label className="explore-search">
      <span aria-hidden="true"><Search size={16} /></span>
      <span className="sr-only">Search salons</span>
      <input
        type="search"
        value={query}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search salon, area, or service"
      />
    </label>
  )
}
