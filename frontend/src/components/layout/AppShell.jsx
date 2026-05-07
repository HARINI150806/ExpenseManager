import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useEffect } from 'react'
import { isTokenExpired, willTokenExpireSoon } from '../../utils/tokenUtils'
import toast from 'react-hot-toast'

const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-medium transition ${isActive
    ? 'bg-green-600 text-white shadow-lg shadow-green-600/20'
    : 'text-slate-600 hover:bg-white/80 hover:text-slate-900'}`

export default function AppShell() {
  const { logout } = useAuth()

  useEffect(() => {
    const checkTokenExpiry = () => {
      const token = localStorage.getItem('expense_access_token')
      if (!token) return

      if (isTokenExpired(token)) {
        toast.error('Session expired. Please login again.')
        logout()
        return
      }

      if (willTokenExpireSoon(token, 5)) {
        toast.error('Your session will expire in 5 minutes. Please save your work.')
      }
    }

    // Check token expiry every minute
    const interval = setInterval(checkTokenExpiry, 60000)

    // Check on mount
    checkTokenExpiry()

    return () => clearInterval(interval)
  }, [logout])

  return (
    <div className="min-h-screen text-slate-900">
      <header className="sticky top-0 z-30 border-b border-green-200/40 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <Link to="/home" className="flex items-center gap-3 self-start">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-green-600 text-base font-bold text-white shadow-lg shadow-green-500/30">
              EM
            </span>
            <span>
              <span className="block text-lg font-bold tracking-tight text-slate-950">
                Smart Expense Manager
              </span>
              <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">
                AI-based financial tracking
              </span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2 rounded-full border border-green-200/50 bg-white/70 p-2 shadow-sm shadow-green-200/30">
            <NavLink to="/home" className={linkClass}>Home</NavLink>
            <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
            <NavLink to="/expenses" className={linkClass}>Expenses</NavLink>
            <NavLink to="/budgets" className={linkClass}>Budgets</NavLink>
            <NavLink to="/goals" className={linkClass}>Goals</NavLink>
            <NavLink to="/insights" className={linkClass}>AI Insights</NavLink>
            <button
              type="button"
              onClick={logout}
              className="rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  )
}
