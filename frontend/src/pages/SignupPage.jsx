import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { authService } from '../services/authService'

const benefits = [
  'Track every rupee with clarity',
  'Get smarter savings signals',
]

export default function SignupPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await authService.register(
        formData.name,
        formData.email,
        formData.password
      )
      login(response.accessToken)
      toast.success('Account created successfully!')
      navigate('/dashboard')
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Registration failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-4 px-4 py-4 lg:grid-cols-[3fr_2fr] lg:gap-8">
      <section className="order-2 space-y-4 lg:order-1">
        <div className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-amber-800 shadow-sm">
          Get started
        </div>

        <div className="space-y-3">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
            Build your financial control.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-slate-600">
            Register now and start tracking expenses, building budgets, and unlocking AI-powered financial insights in minutes.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {benefits.map((item) => (
            <div key={item} className="rounded-2xl border border-amber-100/50 bg-gradient-to-br from-amber-50/80 to-white/80 p-4 shadow-sm backdrop-blur">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><span className="text-amber-600">✓</span> {item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="order-1 rounded-[1.75rem] border border-slate-200/60 bg-white/95 p-5 shadow-[0_32px_64px_-28px_rgba(15,23,42,0.35)] backdrop-blur-md lg:order-2">
        <div className="mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-sm font-bold text-white shadow-lg shadow-amber-500/30">+</div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-emerald-600">Create account</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">Sign up</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Full Name</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-50 disabled:text-slate-500"
              required
              disabled={loading}
              autoComplete="name"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Email Address</span>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-50 disabled:text-slate-500"
              required
              disabled={loading}
              autoComplete="email"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Password</span>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:bg-slate-50 disabled:text-slate-500"
                required
                disabled={loading}
                autoComplete="new-password"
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
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-2 font-bold text-white shadow-lg shadow-slate-900/30 transition duration-200 hover:shadow-xl hover:shadow-slate-900/40 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none active:scale-95"
          >
            {loading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="mt-4 border-t border-slate-200 pt-4">
          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <a href="/login" className="font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline">
              Sign in
            </a>
          </p>
        </div>
      </section>
    </div>
  )
}
