import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { authService } from '../services/authService'

const highlights = [
  'Real-time spend tracking',
  'AI-assisted monthly insights',
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    try {
      const response = await authService.login(email, password)
      login(response.accessToken)
      toast.success('Logged in successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Invalid email or password'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl items-center gap-8 px-4 py-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
      <section className="space-y-8">
        <div className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 shadow-sm">
          Secure access
        </div>

        <div className="space-y-5">
          <h1 className="max-w-2xl text-5xl font-bold tracking-tight text-slate-950 sm:text-6xl">
            Manage spending with clarity.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-slate-600">
            Sign in to your dashboard and gain control over every transaction, with AI insights and smart budgeting.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {highlights.map((item) => (
            <div key={item} className="rounded-2xl border border-emerald-100/50 bg-gradient-to-br from-emerald-50/80 to-white/80 p-4 shadow-sm backdrop-blur">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><span className="text-emerald-600">✓</span> {item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-slate-200/60 bg-white/95 p-8 shadow-[0_32px_64px_-28px_rgba(15,23,42,0.35)] backdrop-blur-md">
        <div className="mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-lg font-bold text-white shadow-lg shadow-emerald-500/30">₹</div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-emerald-600">Welcome back</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Sign in</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <span className="mb-2.5 block text-sm font-semibold text-slate-700">Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-50 disabled:text-slate-500"
              required
              disabled={loading}
              autoComplete="email"
            />
          </label>

          <label className="block">
            <span className="mb-2.5 block text-sm font-semibold text-slate-700">Password</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-50 disabled:text-slate-500"
                required
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-3 flex items-center text-slate-500 transition hover:text-slate-700"
                disabled={loading}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                    <path d="M3.98 8.223A10.5 10.5 0 0 0 2 12s3.75 7 10 7c1.075 0 2.09-.152 3.043-.41" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M6.5 6.5 17.5 17.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M10.477 10.48a2 2 0 1 0 2.827 2.827" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9.88 4.24A11.2 11.2 0 0 1 12 4c6.25 0 10 8 10 8a18.8 18.8 0 0 1-3.05 4.03" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                    <path d="M2 12s3.75-8 10-8 10 8 10 8-3.75 8-10 8-10-8-10-8Z" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 font-bold text-white shadow-lg shadow-emerald-600/30 transition duration-200 hover:shadow-xl hover:shadow-emerald-600/40 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none active:scale-95"
          >
            {loading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-6">
          <p className="text-center text-sm text-slate-600">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
