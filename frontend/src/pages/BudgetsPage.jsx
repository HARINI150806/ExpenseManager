import { useEffect, useState } from 'react'
import BudgetForm from '../components/BudgetForm'
import BudgetList from '../components/BudgetList'
import { budgetService } from '../services/budgetService'
import toast from 'react-hot-toast'

export default function BudgetsPage() {
  const [monthYear, setMonthYear] = useState(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  })
  const [showForm, setShowForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [suggestions, setSuggestions] = useState([])
  const [suggestionsLoading, setSuggestionsLoading] = useState(true)
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    loadBudgets()
    loadSuggestions()
  }, [monthYear, refreshKey])

  const loadBudgets = async () => {
    setLoading(true)
    try {
      const data = await budgetService.getBudgetStatuses(monthYear)
      setBudgets(data)
    } catch (error) {
      setBudgets([])
    } finally {
      setLoading(false)
    }
  }

  const loadSuggestions = async () => {
    setSuggestionsLoading(true)
    try {
      const data = await budgetService.getBudgetSuggestions(monthYear)
      setSuggestions(Array.isArray(data) ? data : [])
    } catch (error) {
      setSuggestions([])
    } finally {
      setSuggestionsLoading(false)
    }
  }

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

  const handleApplySuggestion = async (item) => {
    if (!item?.category || !item?.suggestedLimit) return
    setApplying(true)
    try {
      await budgetService.createBudget(item.category, Number(item.suggestedLimit), monthYear)
      toast.success(`Applied suggestion for ${item.category}`)
      setRefreshKey((prev) => prev + 1)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply suggestion')
    } finally {
      setApplying(false)
    }
  }

  const handleApplyAllSuggestions = async () => {
    if (!suggestions.length) return
    setApplying(true)
    try {
      await Promise.all(
        suggestions.map((item) => budgetService.createBudget(item.category, Number(item.suggestedLimit), monthYear))
      )
      toast.success('Applied all budget suggestions')
      setRefreshKey((prev) => prev + 1)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply all suggestions')
    } finally {
      setApplying(false)
    }
  }

  const confidenceClasses = {
    HIGH: 'bg-emerald-100 text-emerald-700',
    MEDIUM: 'bg-amber-100 text-amber-700',
    LOW: 'bg-slate-200 text-slate-700',
  }

  const totalLimit = budgets.reduce((sum, item) => sum + (Number(item.limitAmount) || 0), 0)
  const totalSpent = budgets.reduce((sum, item) => sum + (Number(item.spent) || 0), 0)
  const totalRemaining = budgets.reduce((sum, item) => sum + (Number(item.remaining) || 0), 0)
  const overLimitCount = budgets.filter((item) => item.exceeded).length
  const utilization = totalLimit > 0 ? Math.min((totalSpent / totalLimit) * 100, 100) : 0
  const utilizationLabel = utilization >= 100 ? 'Over budget' : utilization >= 80 ? 'Needs attention' : 'Healthy'
  const utilizationTone = utilization >= 100 ? 'rose' : utilization >= 80 ? 'amber' : 'emerald'

  return (
    <div className="mx-auto max-w-7xl space-y-4 p-4 sm:p-6">
      <section className="rounded-[2rem] border border-green-200/30 bg-gradient-to-r from-slate-950 via-slate-900 to-green-950 p-6 text-white shadow-[0_28px_80px_-32px_rgba(15,23,42,0.5)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex rounded-full border border-green-400/30 bg-green-500/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-green-300">
              Budget dashboard
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Budget Management</h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Keep monthly spending under control with live limits, category tracking, and clear budget health indicators.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-green-300">Selected month</p>
            <p className="mt-1.5 text-xl font-bold text-white">{monthYear}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">Period</p>
                <h2 className="mt-1.5 text-xl font-bold text-slate-950">Monthly budget overview</h2>
                <p className="mt-1 text-sm text-slate-500">Switch months and review overall budget health in one place.</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handlePreviousMonth}
                  className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                  type="button"
                >
                  ← Prev
                </button>

                <input
                  type="month"
                  value={monthYear}
                  onChange={handleMonthChange}
                  className="rounded-full border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-900 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/20"
                />

                <button
                  onClick={handleNextMonth}
                  className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
                  type="button"
                >
                  Next →
                </button>

                <button
                  onClick={handleToday}
                  className="rounded-full bg-green-600 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-green-700 hover:shadow-lg hover:shadow-green-600/25"
                  type="button"
                >
                  This Month
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-[170px_1fr] md:items-center">
              <div className={`mx-auto flex h-40 w-40 items-center justify-center rounded-full ${utilizationTone === 'rose' ? 'bg-rose-500' : utilizationTone === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ backgroundImage: `conic-gradient(${utilizationTone === 'rose' ? '#f43f5e' : utilizationTone === 'amber' ? '#f59e0b' : '#10b981'} ${utilization}%, #e2e8f0 ${utilization}% 100%)` }}>
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white text-center shadow-sm">
                  <p className={`text-2xl font-bold ${utilizationTone === 'rose' ? 'text-rose-600' : utilizationTone === 'amber' ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {utilization.toFixed(0)}%
                  </p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    {utilizationLabel}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Total limit</p>
                  <p className="mt-1.5 text-lg font-bold text-slate-950">₹{totalLimit.toFixed(2)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Spent</p>
                  <p className="mt-1.5 text-lg font-bold text-slate-950">₹{totalSpent.toFixed(2)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Remaining</p>
                  <p className="mt-1.5 text-lg font-bold text-slate-950">₹{totalRemaining.toFixed(2)}</p>
                </div>
                <div className={`rounded-2xl px-4 py-3 ${overLimitCount > 0 ? 'bg-rose-50' : 'bg-emerald-50'}`}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Over limit</p>
                  <p className={`mt-1.5 text-lg font-bold ${overLimitCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {overLimitCount}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">Budgets</p>
                <h2 className="mt-1.5 text-xl font-bold text-slate-950">Category cards</h2>
                <p className="mt-1 text-sm text-slate-500">Each card shows the current month status for that category.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {budgets.length} categories
              </span>
            </div>
            <BudgetList monthYear={monthYear} refreshTrigger={refreshKey} budgets={budgets} loading={loading} />
          </div>
        </div>

        <aside className="space-y-4">
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="w-full rounded-[2rem] border border-dashed border-green-300 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-green-400 hover:shadow-lg"
              type="button"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">New budget</p>
              <h3 className="mt-1.5 text-xl font-bold text-slate-950">Create category limit</h3>
              <p className="mt-2 text-sm text-slate-500">Add a monthly cap for food, travel, shopping, and more.</p>
              <div className="mt-3 inline-flex rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white">
                + Add Budget
              </div>
            </button>
          ) : (
            <BudgetForm monthYear={monthYear} onBudgetAdded={handleBudgetAdded} onCancel={() => setShowForm(false)} />
          )}

          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">Tips</p>
            <h3 className="mt-1.5 text-xl font-bold text-slate-950">Keep budgets healthy</h3>
            <div className="mt-4 space-y-2.5">
              {[
                'Set one budget per category per month.',
                'Watch the amber zone at 80% usage.',
                'Review overspending before adding new expenses.',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-2.5">
                  <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700">
                    ✓
                  </span>
                  <p className="text-sm leading-6 text-slate-600">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">Auto-tuning</p>
                <h3 className="mt-1.5 text-xl font-bold text-slate-950">Suggested budgets</h3>
                <p className="mt-1 text-sm text-slate-500">ML-based limits using 6-month behavior, trend, and seasonality.</p>
              </div>
              <button
                onClick={handleApplyAllSuggestions}
                disabled={applying || suggestionsLoading || suggestions.length === 0}
                type="button"
                className="rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
              >
                {applying ? 'Applying...' : 'Apply All'}
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {suggestionsLoading && (
                <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">Loading suggestions...</div>
              )}

              {!suggestionsLoading && suggestions.length === 0 && (
                <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  No suggestions available yet. Add a few months of expenses for stronger predictions.
                </div>
              )}

              {!suggestionsLoading && suggestions.slice(0, 5).map((item) => (
                <div key={item.category} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-slate-900">{item.category}</p>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${confidenceClasses[item.confidence] || confidenceClasses.LOW}`}>
                      {item.confidence}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-700">
                    Suggested: <span className="font-semibold">₹{Number(item.suggestedLimit || 0).toFixed(2)}</span>
                    {' · '}
                    Current: <span className="font-semibold">₹{Number(item.currentLimit || 0).toFixed(2)}</span>
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{item.rationale}</p>
                  <p className="mt-1 text-xs font-medium text-green-700">
                    Potential monthly savings: ₹{Number(item.estimatedSavings || 0).toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleApplySuggestion(item)}
                    disabled={applying}
                    type="button"
                    className="mt-3 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-green-300 hover:bg-green-50 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Apply
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  )
}
