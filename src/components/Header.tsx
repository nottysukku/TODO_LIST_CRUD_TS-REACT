import { Link, NavLink } from 'react-router-dom'

// App header with primary navigation
export default function Header() {
  return (
    <header className="header">
      <div className="container header-inner fade-in">
        <h1 className="brand">
          <Link to="/">User Manager</Link>
        </h1>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>Home</NavLink>
          <Link to="/users/new" className="btn primary">Create</Link>
        </nav>
      </div>
    </header>
  )
}
