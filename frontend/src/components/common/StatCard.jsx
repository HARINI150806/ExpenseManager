export default function StatCard({ label, value }) {
  return (
    <div className="group relative overflow-hidden rounded-[1.5rem] border border-slate-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-200/70">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-green-500 via-green-600 to-yellow-500" />
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950">{value}</p>
    </div>
  )
}
