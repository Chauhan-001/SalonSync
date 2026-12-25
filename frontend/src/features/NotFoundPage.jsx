import { Link } from 'react-router-dom'
import './NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <p className="not-found-page__eyebrow">404</p>
      <h1>Page not found</h1>
      <p>We could not find the page you were looking for.</p>
      <div className="not-found-page__actions">
        <Link to="/">Go home</Link>
        <Link to="/customer/explore">Explore salons</Link>
      </div>
    </main>
  )
}
