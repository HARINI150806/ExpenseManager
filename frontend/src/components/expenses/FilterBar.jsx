import { useState } from 'react'

const categories = ['All', 'FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'HEALTH', 'ENTERTAINMENT', 'OTHER']

const getCategoryIcon = (category) => {
  const icons = {
    FOOD: '🍽️',
    TRAVEL: '✈️',
    BILLS: '📄',
    SHOPPING: '🛍️',
    HEALTH: '🏥',
    ENTERTAINMENT: '🎬',
    OTHER: '📦',
    All: '📊',
  }
  return icons[category] || '📦'
}

export default function FilterBar({ onFilter, isLoading }) {
  const [filters, setFilters] = useState({
    category: 'All',
    from: '',
    to: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    const newFilters = {
      ...filters,
      [name]: value,
    }
    setFilters(newFilters)
  }

  const handleApplyFilter = () => {
    onFilter({
      category: filters.category === 'All' ? null : filters.category,
      from: filters.from || null,
      to: filters.to || null,
    })
  }

  const handleReset = () => {
    setFilters({
      category: 'All',
      from: '',
      to: '',
    })
    onFilter({
      category: null,
      from: null,
      to: null,
    })
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-lg">🔍</span>
        <h3 className="font-semibold text-slate-900">Filter Expenses</h3>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
            {getCategoryIcon('All')} Category
          </label>
          <select
            name="category"
            value={filters.category}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            disabled={isLoading}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {getCategoryIcon(cat)} {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
            📅 From Date
          </label>
          <input
            type="date"
            name="from"
            value={filters.from}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
            📅 To Date
          </label>
          <input
            type="date"
            name="to"
            value={filters.to}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            disabled={isLoading}
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={handleApplyFilter}
            disabled={isLoading}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-600 to-green-700 px-4 py-2 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-green-500/30 active:scale-95 disabled:opacity-60"
          >
            ✓ Apply
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:border-slate-400 active:scale-95 disabled:opacity-60"
          >
            ↻ Reset
          </button>
        </div>
      </div>
    </div>
  )
}
