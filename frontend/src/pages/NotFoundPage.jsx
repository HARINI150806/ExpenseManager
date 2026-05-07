import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center text-center">
      <div className="rounded-[2rem] border border-white/70 bg-white/80 p-10 shadow-[0_30px_80px_-35px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-950 text-2xl font-bold text-white shadow-lg shadow-slate-900/20">
          404
        </div>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-950">Page not found</h1>
        <p className="mt-3 text-slate-600">The page you requested does not exist or has moved.</p>
        <Link to="/dashboard" className="mt-8 inline-flex rounded-full bg-slate-950 px-6 py-3 font-semibold text-white transition hover:bg-slate-800">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
