import { useState, useEffect } from 'react'
import { budgetService } from '../services/budgetService'
import toast from 'react-hot-toast'

export default function BudgetForm({ monthYear, onBudgetAdded, onCancel }) {
  const [category, setCategory] = useState('FOOD')
  const [limitAmount, setLimitAmount] = useState('')
  const [loading, setLoading] = useState(false)

  const categories = ['FOOD', 'TRAVEL', 'BILLS', 'SHOPPING', 'HEALTH', 'ENTERTAINMENT', 'OTHER']

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!limitAmount || parseFloat(limitAmount) <= 0) {
      toast.error('Please enter a valid budget limit')
      return
    }

    setLoading(true)
    try {
      await budgetService.createBudget(category, parseFloat(limitAmount), monthYear)
      toast.success('Budget created successfully')
      setCategory('FOOD')
      setLimitAmount('')
      onBudgetAdded?.()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create budget')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-green-600">New budget</p>
          <h3 className="mt-2 text-xl font-bold text-slate-950">Set category spending limit</h3>
          <p className="mt-1 text-sm text-slate-500">Month: {monthYear}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">Current month</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Budget planning</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[1.1fr_0.9fr_1fr]">
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600">Budget Limit (₹)</label>
          <input
            type="number"
            value={limitAmount}
            onChange={(e) => setLimitAmount(e.target.value)}
            placeholder="5000"
            min="0"
            step="0.01"
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-2xl bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-green-600/25 active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Add Budget'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98]"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
