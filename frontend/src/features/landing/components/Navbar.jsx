import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="nav-bar">
      <div className="nav-inner">
        <Link className="nav-logo" to="/">
          <img className="nav-logo-img" src="/favicon.png" alt="SalonSync logo" />
          SalonSync
        </Link>
        <div className="nav-actions">
          <Link to="/login" className="btn btn-rose">
            Login
          </Link>
          <Link to="/signup" className="btn btn-plum">
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  )
}
