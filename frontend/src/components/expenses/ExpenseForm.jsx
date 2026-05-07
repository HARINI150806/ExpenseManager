import { useState } from 'react'
import toast from 'react-hot-toast'

const categories = ['FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'HEALTH', 'ENTERTAINMENT', 'OTHER']
const recurringFrequencies = ['WEEKLY', 'MONTHLY', 'YEARLY']

export default function ExpenseForm({ onSubmit, initialData = null, isLoading = false }) {
  const [formData, setFormData] = useState(
    initialData || {
      title: '',
      amount: '',
      category: 'OTHER',
      date: new Date().toISOString().split('T')[0],
      recurring: false,
      recurringFrequency: 'MONTHLY',
    }
  )

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.title || !formData.amount || !formData.category) {
      toast.error('Please fill all required fields')
      return
    }

    onSubmit({
      title: formData.title,
      amount: parseFloat(formData.amount),
      category: formData.category,
      date: formData.date,
      recurring: formData.recurring,
      recurringFrequency: formData.recurring ? formData.recurringFrequency : 'NONE',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-bold text-slate-950">{initialData ? 'Edit Expense' : 'Add New Expense'}</h3>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Title *</span>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Lunch at restaurant"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            required
            disabled={isLoading}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Amount (INR) *</span>
          <input
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            required
            disabled={isLoading}
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Category *</span>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            disabled={isLoading}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Date *</span>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            required
            disabled={isLoading}
          />
        </label>
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          name="recurring"
          checked={formData.recurring}
          onChange={handleChange}
          className="h-4 w-4 rounded border-slate-300 text-green-600 focus:ring-green-500"
          disabled={isLoading}
        />
        <span className="text-xs font-medium text-slate-600">Make this a recurring expense</span>
      </label>

      {formData.recurring && (
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Recurring Frequency</span>
          <select
            name="recurringFrequency"
            value={formData.recurringFrequency || 'MONTHLY'}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/15"
            disabled={isLoading}
          >
            {recurringFrequencies.map((freq) => (
              <option key={freq} value={freq}>
                {freq}
              </option>
            ))}
          </select>
        </label>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg bg-gradient-to-r from-green-600 to-green-700 px-3 py-2 text-xs font-semibold text-white transition hover:brightness-110 disabled:opacity-60 active:scale-95"
      >
        {isLoading ? 'Saving...' : initialData ? 'Update Expense' : 'Add Expense'}
      </button>
    </form>
  )
}
