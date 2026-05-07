import { useState, useEffect } from 'react'
import { budgetService } from '../services/budgetService'
import toast from 'react-hot-toast'

const getCategoryColor = (category) => {
  const colors = {
    FOOD: 'text-orange-700 bg-orange-50 border-orange-200',
    TRAVEL: 'text-blue-700 bg-blue-50 border-blue-200',
    ENTERTAINMENT: 'text-purple-700 bg-purple-50 border-purple-200',
    BILLS: 'text-slate-700 bg-slate-50 border-slate-200',
    HEALTH: 'text-rose-700 bg-rose-50 border-rose-200',
    SHOPPING: 'text-pink-700 bg-pink-50 border-pink-200',
    OTHER: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  }
  return colors[category] || 'text-gray-600 bg-gray-50'
}

const getCategoryIcon = (category) => {
  const icons = {
    FOOD: '🍽️',
    TRAVEL: '✈️',
    ENTERTAINMENT: '🎬',
    BILLS: '📄',
    HEALTH: '🏥',
    SHOPPING: '🛍️',
    OTHER: '📦',
  }
  return icons[category] || '📦'
}

export default function BudgetList({ monthYear, refreshTrigger, budgets: externalBudgets, loading: externalLoading }) {
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const hasExternalData = Array.isArray(externalBudgets)

  useEffect(() => {
    if (!hasExternalData) {
      loadBudgets()
    }
  }, [monthYear, refreshTrigger, hasExternalData])

  useEffect(() => {
    if (hasExternalData) {
      setBudgets(externalBudgets)
    }
  }, [externalBudgets, hasExternalData])

  const loadBudgets = async () => {
    setLoading(true)
    try {
      const statuses = await budgetService.getBudgetStatuses(monthYear)
      setBudgets(statuses)
    } catch (error) {
      if (error.response?.status !== 401 && error.response?.status !== 403) {
        toast.error('Failed to load budgets')
      }
    } finally {
      setLoading(false)
    }
  }

  const displayedBudgets = hasExternalData ? externalBudgets : budgets
  const isLoading = hasExternalData ? Boolean(externalLoading) : loading

  const handleDelete = async (categoryToDelete, monthToDelete) => {
    if (!window.confirm('Delete this budget?')) return

    try {
      // Find the budget ID by category and month
      // Since we don't have the ID from BudgetStatus, we need to modify this
      // For now, we'll need to get all budgets and find the matching one
      const allBudgets = await budgetService.getBudgets(monthToDelete)
      const budgetToDelete = allBudgets.find((b) => b.category === categoryToDelete)

      if (budgetToDelete) {
        await budgetService.deleteBudget(budgetToDelete.id)
        toast.success('Budget deleted')
        loadBudgets()
      }
    } catch (error) {
      toast.error('Failed to delete budget')
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-green-600" />
        <p className="text-sm font-medium text-slate-600">Loading budget dashboard...</p>
      </div>
    )
  }

  if (!displayedBudgets || displayedBudgets.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-white p-10 text-center">
        <p className="text-3xl">📊</p>
        <h3 className="mt-3 text-lg font-bold text-slate-900">No budgets set yet</h3>
        <p className="mt-2 text-sm text-slate-500">Create your first category budget to start tracking spending.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {displayedBudgets.map((budget) => (
        <div
          key={`${budget.monthYear}-${budget.category}`}
          className="w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${getCategoryColor(budget.category)}`}>
                <span>{getCategoryIcon(budget.category)}</span>
                <span>{budget.category}</span>
              </span>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className={`h-2 w-2 rounded-full ${budget.exceeded ? 'bg-rose-500' : budget.percentageUsed >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                <span>{budget.exceeded ? 'Over budget' : budget.percentageUsed >= 80 ? 'Near limit' : 'Healthy'}</span>
              </div>
            </div>
            <button
              onClick={() => handleDelete(budget.category, budget.monthYear)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
              type="button"
            >
              Delete
            </button>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_180px] lg:items-end">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Spent / Limit</p>
              <p className="mt-2 text-[2rem] font-bold tracking-tight text-slate-950 leading-none break-words">
                ₹{budget.spent?.toFixed(2) || '0.00'}
                <span className="mx-2 text-slate-300">/</span>
                <span className="text-slate-700">₹{budget.limitAmount?.toFixed(2) || '0.00'}</span>
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Month: {budget.monthYear}
              </p>
            </div>

            <div className={`rounded-2xl px-4 py-4 text-center ${budget.percentageUsed >= 100 ? 'bg-rose-50' : budget.percentageUsed >= 80 ? 'bg-amber-50' : 'bg-emerald-50'}`}>
              <p className={`text-2xl font-bold ${budget.percentageUsed >= 100 ? 'text-rose-700' : budget.percentageUsed >= 80 ? 'text-amber-700' : 'text-emerald-700'}`}>
                {budget.percentageUsed || 0}%
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Used</p>
            </div>
          </div>

          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${budget.percentageUsed >= 100 ? 'bg-rose-500' : budget.percentageUsed >= 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min(budget.percentageUsed || 0, 100)}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>{budget.remaining > 0 ? `₹${budget.remaining?.toFixed(2)} remaining` : 'Budget exhausted'}</span>
            <span>{budget.exceeded ? 'Review expense categories' : 'On track for the month'}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
