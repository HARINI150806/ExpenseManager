import { useState, useEffect } from 'react'
import { budgetService } from '../services/budgetService'
import toast from 'react-hot-toast'

export default function BudgetForm({ monthYear, onBudgetAdded, onCancel }) {
  const [category, setCategory] = useState('FOOD')
  const [limitAmount, setLimitAmount] = useState('')
  const [loading, setLoading] = useState(false)

  const categories = ['FOOD', 'TRANSPORT', 'ENTERTAINMENT', 'UTILITIES', 'HEALTHCARE', 'SHOPPING', 'OTHER']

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
    <form onSubmit={handleSubmit} className="p-4 bg-white rounded-lg border border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
            Budget Limit (₹)
          </label>
          <input
            type="number"
            value={limitAmount}
            onChange={(e) => setLimitAmount(e.target.value)}
            placeholder="5000"
            min="0"
            step="0.01"
            className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-2 items-end">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-3 py-1.5 text-xs font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Add Budget'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  )
}
