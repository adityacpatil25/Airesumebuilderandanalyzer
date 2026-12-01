import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import Button from '../common/Button'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/resumes', label: 'My Resumes' },
  { to: '/analyzer', label: 'Analyzer' },
  { to: '/job-match', label: 'Job Match' },
  { to: '/interview/new', label: 'Interview' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  const links = user?.role === 'admin' ? [...NAV_LINKS, { to: '/admin', label: 'Admin' }] : NAV_LINKS

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`

  return (
    <header className="app-navbar border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/dashboard" className="app-brand text-lg font-bold text-indigo-600">
          <span className="app-brand-mark" aria-hidden="true">A</span>
          <span>AI Resume Coach</span>
        </Link>

        {/* desktop */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="app-user-name text-sm text-gray-600">{user?.name}</span>
          <Button variant="secondary" onClick={logout}>
            Logout
          </Button>
        </div>

        {/* mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="rounded-md p-2 text-gray-600 hover:bg-gray-100 md:hidden"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {/* mobile panel */}
      {open && (
        <div className="space-y-1 border-t px-4 py-3 md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm text-gray-600">{user?.name}</span>
            <Button variant="secondary" onClick={logout}>
              Logout
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}