import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import ExpenseForm from '../components/expenses/ExpenseForm'
import ExpenseTable from '../components/expenses/ExpenseTable'
import FilterBar from '../components/expenses/FilterBar'
import { expenseService } from '../services/expenseService'
import { budgetService } from '../services/budgetService'

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [filters, setFilters] = useState({ category: null, from: null, to: null })
  const [budgetAlerts, setBudgetAlerts] = useState([])
  const [recurringTemplates, setRecurringTemplates] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(() => new Date())

  useEffect(() => {
    fetchExpenses()
    fetchBudgetAlerts()
    fetchRecurringTemplates()
  }, [])

  const fetchExpenses = async () => {
    setIsLoading(true)
    try {
      const recurringResult = await expenseService.generateRecurringExpenses()
      if ((recurringResult?.generatedCount || 0) > 0) {
        toast.success(`Added ${recurringResult.generatedCount} recurring transaction(s) for this month`)
      }

      const data = await expenseService.getAllExpenses()
      setExpenses(data)
    } catch (error) {
      toast.error('Failed to load expenses')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchBudgetAlerts = async () => {
    try {
      const today = new Date()
      const monthYear = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
      const statuses = await budgetService.getBudgetStatuses(monthYear)
      const alerts = statuses.filter((s) => s.exceeded || s.percentageUsed >= 80)
      setBudgetAlerts(alerts)
    } catch (error) {
      // Silently fail if no budgets are set
    }
  }

  const fetchRecurringTemplates = async () => {
    try {
      const data = await expenseService.getRecurringTemplates()
      setRecurringTemplates(Array.isArray(data) ? data : [])
    } catch (error) {
      setRecurringTemplates([])
    }
  }

  const handleCreateExpense = async (expenseData) => {
    setIsLoading(true)
    try {
      await expenseService.createExpense(expenseData)
      toast.success('Expense added successfully!')
      fetchExpenses()
      fetchBudgetAlerts()
      fetchRecurringTemplates()
      setShowForm(false)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create expense')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateExpense = async (expenseData) => {
    setIsLoading(true)
    try {
      await expenseService.updateExpense(editingExpense.id, expenseData)
      toast.success('Expense updated successfully!')
      fetchExpenses()
      fetchBudgetAlerts()
      fetchRecurringTemplates()
      setEditingExpense(null)
      setShowForm(false)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update expense')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteExpense = async (id) => {
    setIsLoading(true)
    try {
      await expenseService.deleteExpense(id)
      toast.success('Expense deleted successfully!')
      fetchExpenses()
      fetchBudgetAlerts()
      fetchRecurringTemplates()
    } catch (error) {
      toast.error('Failed to delete expense')
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditExpense = (expense) => {
    setEditingExpense(expense)
    setShowForm(true)
  }

  const handleFilterChange = async (newFilters) => {
    setFilters(newFilters)
  }

  const getMonthRange = (monthDate) => {
    const start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
    const end = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)
    const formatLocalDate = (date) => {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    return {
      from: formatLocalDate(start),
      to: formatLocalDate(end),
    }
  }

  const selectedMonthRange = useMemo(() => getMonthRange(selectedMonth), [selectedMonth])

  const filteredExpenses = useMemo(() => {
    const selectedMonthStart = new Date(selectedMonthRange.from)
    const selectedMonthEnd = new Date(selectedMonthRange.to)

    return expenses.filter((expense) => {
      const expenseDate = new Date(expense.date)
      const matchesSelectedMonth = expenseDate >= selectedMonthStart && expenseDate <= selectedMonthEnd
      const matchesCategory = !filters.category || expense.category === filters.category
      const matchesFrom = !filters.from || expenseDate >= new Date(filters.from)
      const matchesTo = !filters.to || expenseDate <= new Date(filters.to)
      return matchesSelectedMonth && matchesCategory && matchesFrom && matchesTo
    })
  }, [expenses, filters, selectedMonthRange.from, selectedMonthRange.to])

  const shiftMonth = (offset) => {
    setSelectedMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  }

  const monthLabel = selectedMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })

  const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0)
  const categoryBreakdown = filteredExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + parseFloat(exp.amount)
    return acc
  }, {})

  const handleExportCsv = () => {
    if (filteredExpenses.length === 0) {
      toast.error('No expenses available to export')
      return
    }

    const headers = ['Date', 'Title', 'Category', 'Amount', 'Recurring']
    const rows = filteredExpenses.map((exp) => [
      exp.date,
      `"${String(exp.title || '').replace(/"/g, '""')}"`,
      exp.category,
      Number(exp.amount).toFixed(2),
      exp.recurring ? 'Yes' : 'No',
    ])

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    const dateStamp = new Date().toISOString().slice(0, 10)

    link.href = url
    link.download = `expenses-${dateStamp}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    toast.success('Expenses exported to CSV')
  }

  const handleRecurringStatusToggle = async (template) => {
    try {
      await expenseService.updateRecurringTemplateStatus(template.id, !template.recurringActive)
      toast.success(template.recurringActive ? 'Recurring template paused' : 'Recurring template resumed')
      await fetchExpenses()
      fetchRecurringTemplates()
    } catch (error) {
      toast.error('Failed to update recurring template status')
    }
  }

  return (
    <section className="space-y-6">
      {/* Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <div className="rounded-[2rem] border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-start gap-3">
            <div className="text-2xl">⚠️</div>
            <div>
              <h3 className="font-bold text-amber-900">Budget Alerts</h3>
              <div className="mt-2 space-y-1">
                {budgetAlerts.map((alert) => (
                  <p key={alert.category} className="text-sm text-amber-800">
                    {alert.exceeded ? (
                      <>
                        <span className="font-semibold">{alert.category}</span> budget exceeded by{' '}
                        <span className="font-semibold">₹{(alert.spent - alert.limitAmount).toFixed(2)}</span>
                      </>
                    ) : (
                      <>
                        <span className="font-semibold">{alert.category}</span> is at{' '}
                        <span className="font-semibold">{alert.percentageUsed}%</span> of budget
                      </>
                    )}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-[2rem] border border-slate-200/70 bg-white p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Expenses</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Transaction management</h1>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => setSelectedMonth(new Date())}
                className="rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-sm font-semibold text-green-700 transition hover:border-green-300 hover:bg-green-100"
              >
                Current Month
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
              >
                Next →
              </button>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
                {monthLabel}
              </span>
            </div>
          </div>
          {!showForm && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportCsv}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                type="button"
              >
                Export CSV
              </button>
              <button
                onClick={() => {
                  setEditingExpense(null)
                  setShowForm(true)
                }}
                className="rounded-full bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
                type="button"
              >
                + Add Expense
              </button>
            </div>
          )}
        </div>

        {showForm && (
          <div className="mt-6">
            <ExpenseForm
              onSubmit={editingExpense ? handleUpdateExpense : handleCreateExpense}
              initialData={
                editingExpense
                  ? {
                      title: editingExpense.title,
                      amount: editingExpense.amount,
                      category: editingExpense.category,
                      date: editingExpense.date,
                      recurring: editingExpense.recurring,
                    }
                  : null
              }
              isLoading={isLoading}
            />
            <button
              onClick={() => {
                setEditingExpense(null)
                setShowForm(false)
              }}
              className="mt-3 text-sm text-slate-600 transition hover:text-slate-900"
            >
              Cancel
            </button>
          </div>
        )}

        {!showForm && (
          <>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                <p className="text-sm text-green-700">Total Spent</p>
                <p className="mt-2 text-2xl font-bold text-green-900">₹{totalExpenses.toFixed(2)}</p>
              </div>
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm text-blue-700">Total Transactions</p>
                <p className="mt-2 text-2xl font-bold text-blue-900">{filteredExpenses.length}</p>
              </div>
              <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4">
                <p className="text-sm text-purple-700">Average Transaction</p>
                <p className="mt-2 text-2xl font-bold text-purple-900">
                  ₹{filteredExpenses.length > 0 ? (totalExpenses / filteredExpenses.length).toFixed(2) : '0.00'}
                </p>
              </div>
            </div>

            {Object.keys(categoryBreakdown).length > 0 && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700">Category Breakdown</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Object.entries(categoryBreakdown).map(([category, amount]) => (
                    <div
                      key={category}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                    >
                      {category}: ₹{amount.toFixed(2)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <FilterBar onFilter={handleFilterChange} isLoading={isLoading} />

      <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-green-600">Recurring</p>
            <h3 className="mt-1 text-xl font-bold text-slate-950">Manage recurring templates</h3>
            <p className="mt-1 text-sm text-slate-500">Pause or resume automatic weekly/monthly/yearly entries.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {recurringTemplates.length} template(s)
          </span>
        </div>

        {recurringTemplates.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
            No recurring templates yet. Create an expense with recurring enabled to add one.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {recurringTemplates.map((template) => (
              <div key={template.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{template.title}</p>
                  <p className="text-xs text-slate-600">
                    ₹{Number(template.amount).toFixed(2)} • {template.category} • {template.recurringFrequency || 'MONTHLY'}
                  </p>
                </div>
                <button
                  onClick={() => handleRecurringStatusToggle(template)}
                  type="button"
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${template.recurringActive ? 'bg-amber-100 text-amber-700 hover:bg-amber-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                >
                  {template.recurringActive ? 'Pause' : 'Resume'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ExpenseTable
        expenses={filteredExpenses}
        onEdit={handleEditExpense}
        onDelete={handleDeleteExpense}
        isLoading={isLoading}
      />
    </section>
  )
}

