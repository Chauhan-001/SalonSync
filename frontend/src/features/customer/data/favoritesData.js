export const initialFavorites = [
  {
    id: 1,
    name: 'The Glow Room',
    initial: 'G',
    location: 'Indiranagar · 1.2 km',
    rating: '4.9',
    price: 'From ₹499',
    color: 'linear-gradient(145deg, #d7bdc3, #8f6674)',
  },
  {
    id: 2,
    name: 'Studio Bloom',
    initial: 'B',
    location: 'Koramangala · 2.8 km',
    rating: '4.8',
    price: 'From ₹699',
    color: 'linear-gradient(145deg, #b8c7bb, #657f70)',
  },
  {
    id: 4,
    name: 'Serene Rituals',
    initial: 'S',
    location: 'Jayanagar · 4.1 km',
    rating: '4.9',
    price: 'From ₹1,199',
    color: 'linear-gradient(145deg, #b8d2d0, #587e7a)',
  },
]

export function loadFavorites() {
  try {
    const storedFavorites = localStorage.getItem('salonsync-favorites')
    return storedFavorites
      ? JSON.parse(storedFavorites)
      : initialFavorites
  } catch {
    return initialFavorites
  }
}

export function saveFavorites(favorites) {
  localStorage.setItem('salonsync-favorites', JSON.stringify(favorites))
}
