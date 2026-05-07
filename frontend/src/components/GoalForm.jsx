import { useState } from 'react'
import toast from 'react-hot-toast'
import { goalService } from '../services/goalService'

const goalIcons = ['🚀', '🏠', '✈️', '💍', '🎓', '🚗', '💰', '⛱️', '🎮', '📚']

export default function GoalForm({ onGoalAdded, onCancel }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [icon, setIcon] = useState('🚀')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name || !targetAmount || !targetDate) {
      toast.error('Please fill in all required fields')
      return
    }

    if (parseFloat(targetAmount) <= 0) {
      toast.error('Target amount must be greater than 0')
      return
    }

    if (new Date(targetDate) <= new Date()) {
      toast.error('Target date must be in the future')
      return
    }

    setLoading(true)
    try {
      await goalService.createGoal(name, description, parseFloat(targetAmount), targetDate, icon)
      toast.success('Goal created successfully!')
      setName('')
      setDescription('')
      setTargetAmount('')
      setTargetDate('')
      setIcon('🚀')
      onGoalAdded?.()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create goal')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-green-600">New goal</p>
          <h3 className="mt-2 text-xl font-bold text-slate-950">Create savings goal</h3>
          <p className="mt-1 text-sm text-slate-500">Set a target and watch your progress.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600">Goal name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Summer vacation"
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
          />
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600">Target amount (₹) *</label>
          <input
            type="number"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            placeholder="50000"
            min="0"
            step="0.01"
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
          />
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600">Target date *</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
          />
        </div>

        <div>
          <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600">Icon</label>
          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
          >
            {goalIcons.map((ic) => (
              <option key={ic} value={ic}>
                {ic} Goal
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional notes about your goal..."
          rows="2"
          className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition hover:border-slate-400 focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
        />
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-2xl bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 text-sm font-semibold text-white transition hover:shadow-lg hover:shadow-green-600/25 active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Goal'}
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
    </form>
  )
}
