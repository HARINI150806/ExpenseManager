import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { goalService } from '../services/goalService'

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

export default function GoalCard({ goal, onRefresh }) {
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProgress()
  }, [goal.id])

  const loadProgress = async () => {
    setLoading(true)
    try {
      const data = await goalService.getGoalProgress(goal.id)
      setProgress(data)
    } catch (error) {
      setProgress(null)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteGoal = async () => {
    if (!window.confirm('Delete this goal?')) return

    try {
      await goalService.deleteGoal(goal.id)
      toast.success('Goal deleted')
      onRefresh?.()
    } catch (error) {
      toast.error('Failed to delete goal')
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-green-600" />
        </div>
      </div>
    )
  }

  const progressValue = progress?.percentageComplete || 0
  const isCompleted = goal.status === 'COMPLETED'
  const currentSavings = (progress?.monthlyIncome || 0) - (progress?.currentMonthExpenses || 0)

  return (
    <div className={`rounded-3xl border shadow-sm transition ${isCompleted ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-white'}`}>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{goal.icon}</div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-slate-950">{goal.name}</h3>
              {goal.description && <p className="mt-1 text-sm text-slate-500">{goal.description}</p>}
            </div>
          </div>
          <button
            onClick={handleDeleteGoal}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            type="button"
          >
            Delete
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50 to-slate-50 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">This month breakdown</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Monthly income</p>
                <p className="mt-1 text-lg font-bold text-blue-700">{formatCurrency(progress?.monthlyIncome || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Expenses</p>
                <p className="mt-1 text-lg font-bold text-rose-600">- {formatCurrency(progress?.currentMonthExpenses || 0)}</p>
              </div>
              <div className="rounded-xl bg-white p-2">
                <p className="text-xs text-slate-500">Savings</p>
                <p className={`mt-1 text-lg font-bold ${currentSavings >= 0 ? 'text-green-700' : 'text-rose-700'}`}>
                  {currentSavings >= 0 ? '+' : '-'}{formatCurrency(Math.abs(currentSavings))}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Saved</p>
            <p className="mt-1.5 text-lg font-bold text-slate-950">{formatCurrency(progress?.savedAmount || 0)}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Target</p>
            <p className="mt-1.5 text-lg font-bold text-slate-950">{formatCurrency(progress?.targetAmount || 0)}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Remaining</p>
            <p className="mt-1.5 text-lg font-bold text-emerald-600">{formatCurrency(progress?.remaining || 0)}</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-slate-700">Progress</span>
            <span className="text-slate-500">{progressValue}%</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all ${isCompleted ? 'bg-emerald-500' : progressValue >= 75 ? 'bg-green-500' : progressValue >= 50 ? 'bg-amber-500' : 'bg-slate-400'}`}
              style={{ width: `${Math.min(progressValue, 100)}%` }}
            />
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Days remaining</p>
            <p className="mt-1.5 text-lg font-bold text-slate-950">{progress?.daysRemaining || 0}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Monthly needed</p>
            <p className="mt-1.5 text-lg font-bold text-slate-950">{formatCurrency(progress?.monthlyNeeded || 0)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
