import { useState, useEffect } from 'react'
import { budgetService } from '../services/budgetService'
import toast from 'react-hot-toast'

const getCategoryColor = (category) => {
  const colors = {
    FOOD: 'text-orange-600 bg-orange-50',
    TRANSPORT: 'text-blue-600 bg-blue-50',
    ENTERTAINMENT: 'text-purple-600 bg-purple-50',
    UTILITIES: 'text-gray-600 bg-gray-50',
    HEALTHCARE: 'text-red-600 bg-red-50',
    SHOPPING: 'text-pink-600 bg-pink-50',
    OTHER: 'text-indigo-600 bg-indigo-50',
  }
  return colors[category] || 'text-gray-600 bg-gray-50'
}

export default function BudgetList({ monthYear, refreshTrigger }) {
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBudgets()
  }, [monthYear, refreshTrigger])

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

  const handleDelete = async (budgetId) => {
    if (!window.confirm('Delete this budget?')) return

    try {
      await budgetService.deleteBudget(budgetId)
      toast.success('Budget deleted')
      loadBudgets()
    } catch (error) {
      toast.error('Failed to delete budget')
    }
  }

  if (loading) {
    return <div className="text-center text-gray-500 py-8">Loading budgets...</div>
  }

  if (!budgets || budgets.length === 0) {
    return <div className="text-center text-gray-500 py-12">No budgets set for this month</div>
  }

  return (
    <div className="space-y-3">
      {budgets.map((budget) => (
        <div key={`${budget.monthYear}-${budget.category}`} className="p-4 bg-white rounded-lg border border-gray-200">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 text-xs font-semibold rounded ${getCategoryColor(budget.category)}`}>
                {budget.category}
              </span>
              {budget.exceeded && (
                <span className="px-2 py-0.5 text-xs font-semibold text-white bg-red-500 rounded">
                  Over Limit!
                </span>
              )}
            </div>
            <button
              onClick={() => handleDelete(budget.limitAmount)}
              className="text-xs px-2 py-1 text-red-600 hover:bg-red-50 rounded transition"
            >
              Delete
            </button>
          </div>

          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">
              ₹{budget.spent?.toFixed(2) || '0.00'} / ₹{budget.limitAmount?.toFixed(2) || '0.00'}
            </span>
            <span className={`font-semibold ${budget.percentageUsed >= 100 ? 'text-red-600' : budget.percentageUsed >= 80 ? 'text-orange-600' : 'text-green-600'}`}>
              {budget.percentageUsed || 0}%
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${budget.percentageUsed >= 100 ? 'bg-red-500' : budget.percentageUsed >= 80 ? 'bg-orange-500' : 'bg-green-500'}`}
              style={{ width: `${Math.min(budget.percentageUsed || 0, 100)}%` }}
            />
          </div>

          {budget.remaining && budget.remaining > 0 && (
            <div className="text-xs text-gray-500 mt-1">
              ₹{budget.remaining?.toFixed(2) || '0.00'} remaining
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
