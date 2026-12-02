import { NavLink, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useLogout } from '../hooks/useAuth'
import { NAV_ITEMS } from '../constants/navigation'

export default function Layout() {
  const name = useAuthStore((state) => state.name)
  const role = useAuthStore((state) => state.role)
  const logout = useLogout()

  const navItems = NAV_ITEMS[role] || []

  const linkClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-colors ${
      isActive ? 'bg-brand text-white' : 'text-muted hover:bg-brand-soft'
    }`

  return (
    <div className="min-h-screen md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 bg-white border-r border-line flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold text-brand">Shiptrack</h1>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-line">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-9 h-9 rounded-full bg-brand-soft text-brand font-bold flex items-center justify-center">
              {name?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-semibold truncate">{name}</span>
          </div>
          <button onClick={logout} className="btn-ghost w-full text-left text-red-600 hover:bg-red-50">
            Log out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <header className="md:hidden bg-white border-b border-line px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-bold text-brand">Shiptrack</h1>
            <button onClick={logout} className="text-sm font-semibold text-red-600 px-2 py-2">
              Log out
            </button>
          </div>
          <nav className="flex gap-2 mt-3 overflow-x-auto">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}