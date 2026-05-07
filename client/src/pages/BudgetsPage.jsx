import { useState, useEffect } from 'react'
import BudgetForm from '../components/BudgetForm'
import BudgetList from '../components/BudgetList'

export default function BudgetsPage() {
  const [monthYear, setMonthYear] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  })
  const [showForm, setShowForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const handleMonthChange = (e) => {
    setMonthYear(e.target.value)
  }

  const handlePreviousMonth = () => {
    const [year, month] = monthYear.split('-')
    const date = new Date(year, parseInt(month) - 2)
    setMonthYear(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
  }

  const handleNextMonth = () => {
    const [year, month] = monthYear.split('-')
    const date = new Date(year, parseInt(month))
    setMonthYear(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`)
  }

  const handleToday = () => {
    const today = new Date()
    setMonthYear(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`)
  }

  const handleBudgetAdded = () => {
    setRefreshKey((prev) => prev + 1)
    setShowForm(false)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Monthly Budgets</h1>

        {/* Month Navigation */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={handlePreviousMonth}
            className="px-3 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
          >
            ← Prev
          </button>

          <input
            type="month"
            value={monthYear}
            onChange={handleMonthChange}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          <button
            onClick={handleNextMonth}
            className="px-3 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
          >
            Next →
          </button>

          <button
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-semibold bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
          >
            This Month
          </button>
        </div>
      </div>

      {/* Budget Form */}
      <div className="mb-6">
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full px-4 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg transition"
          >
            + Add Budget
          </button>
        ) : (
          <BudgetForm
            monthYear={monthYear}
            onBudgetAdded={handleBudgetAdded}
            onCancel={() => setShowForm(false)}
          />
        )}
      </div>

      {/* Budget List */}
      <div className="bg-white rounded-lg p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Your Budgets</h2>
        <BudgetList monthYear={monthYear} refreshTrigger={refreshKey} />
      </div>
    </div>
  )
}
