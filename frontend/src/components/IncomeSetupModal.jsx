import { useState } from 'react'
import toast from 'react-hot-toast'
import { goalService } from '../services/goalService'

export default function IncomeSetupModal({ isOpen, onClose, onIncomeSet }) {
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    setLoading(true)
    try {
      await goalService.setMonthlyIncome(parseFloat(amount))
      toast.success('Monthly income set successfully!')
      setAmount('')
      onIncomeSet?.()
      onClose?.()
    } catch (error) {
      toast.error('Failed to set monthly income')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-slate-950">Set your monthly income</h2>
            <p className="mt-2 text-sm text-slate-600">
              This helps us calculate your available savings. You can update this anytime.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-semibold text-slate-700">Monthly Income (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter your monthly income"
            min="0"
            step="1000"
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
            disabled={loading}
          />
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={handleSave}
            disabled={loading || !amount}
            className="w-full rounded-xl bg-green-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
          >
            {loading ? 'Setting...' : 'Set Income'}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            type="button"
          >
            Skip for now
          </button>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          💡 Tip: Set your monthly income to enable automatic savings tracking. Goals will calculate how much you can save each month based on income minus expenses.
        </p>
      </div>
    </div>
  )
}
