import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { expenseService } from '../services/expenseService'
import { budgetService } from '../services/budgetService'

const shortcuts = [
  { title: 'Expenses', to: '/expenses', icon: '🧾' },
  { title: 'Budgets', to: '/budgets', icon: '🎯' },
  { title: 'Insights', to: '/insights', icon: '📈' },
  { title: 'Dashboard', to: '/dashboard', icon: '🏠' },
]

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

export default function HomePage() {
  const [expenses, setExpenses] = useState([])
  const [budgetStatuses, setBudgetStatuses] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const monthYear = useMemo(() => {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  }, [])

  useEffect(() => {
    const loadHomeData = async () => {
      setIsLoading(true)
      try {
        const [expenseData, budgetData] = await Promise.all([
          expenseService.getAllExpenses(),
          budgetService.getBudgetStatuses(monthYear),
        ])
        setExpenses(Array.isArray(expenseData) ? expenseData : [])
        setBudgetStatuses(Array.isArray(budgetData) ? budgetData : [])
      } catch (error) {
        setExpenses([])
        setBudgetStatuses([])
      } finally {
        setIsLoading(false)
      }
    }

    loadHomeData()
  }, [monthYear])

  const monthSpending = useMemo(() => {
    return expenses
      .filter((item) => item.date?.startsWith(monthYear))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0)
  }, [expenses, monthYear])

  const totalSpending = useMemo(() => {
    return expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  }, [expenses])

  const budgetLimit = useMemo(() => {
    return budgetStatuses.reduce((sum, item) => sum + Number(item.limitAmount || 0), 0)
  }, [budgetStatuses])

  const budgetUsed = useMemo(() => {
    return budgetStatuses.reduce((sum, item) => sum + Number(item.spent || 0), 0)
  }, [budgetStatuses])

  const utilization = budgetLimit > 0 ? Math.round((budgetUsed / budgetLimit) * 100) : 0
  const overLimitCount = budgetStatuses.filter((item) => item.exceeded).length

  const kpiCards = [
    {
      label: 'Total Spending',
      value: formatCurrency(totalSpending),
      delta: `${expenses.length} transactions`,
      tone: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Month Spending',
      value: formatCurrency(monthSpending),
      delta: `For ${monthYear}`,
      tone: 'text-sky-700 bg-sky-50',
    },
    {
      label: 'Budget Utilization',
      value: `${utilization}%`,
      delta: `${overLimitCount} over limit`,
      tone: utilization >= 100 ? 'text-rose-700 bg-rose-50' : 'text-violet-700 bg-violet-50',
    },
  ]

  const recentItems = useMemo(() => {
    return [...expenses]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 4)
      .map((item) => ({
        date: new Date(item.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        vendor: item.title || 'Untitled',
        category: item.category || 'OTHER',
        amount: `-${formatCurrency(Number(item.amount || 0))}`,
        tone: 'text-slate-700',
      }))
  }, [expenses])

  return (
    <div className="space-y-4 pb-4">
      <section className="rounded-[1.75rem] border border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 px-5 py-5 shadow-sm sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Home</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">Financial Workspace</h1>
            <p className="mt-1 text-sm text-slate-300">Welcome back. Your money overview is organized and ready.</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-slate-100">
            <span>📅</span>
            <span>{monthYear}</span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.45fr_0.95fr]">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-950">Performance Snapshot</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{isLoading ? 'Loading...' : 'Updated now'}</span>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {kpiCards.map((item) => (
                <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">{item.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{item.value}</p>
                  <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.tone}`}>
                    {item.delta}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-950">Recent Transactions</h2>
              <Link to="/expenses" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">
                Open Expenses →
              </Link>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="grid grid-cols-[0.8fr_1.3fr_1fr_1fr] bg-slate-50 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                <span>Date</span>
                <span>Vendor</span>
                <span>Category</span>
                <span className="text-right">Amount</span>
              </div>
              {recentItems.length > 0 ? (
                <div className="divide-y divide-slate-200">
                  {recentItems.map((item) => (
                    <div key={`${item.date}-${item.vendor}`} className="grid grid-cols-[0.8fr_1.3fr_1fr_1fr] items-center px-4 py-3 text-sm">
                      <span className="text-slate-500">{item.date}</span>
                      <span className="font-medium text-slate-900 truncate">{item.vendor}</span>
                      <span className="text-slate-500">{item.category}</span>
                      <span className={`text-right font-bold ${item.tone}`}>{item.amount}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-8 text-center text-sm text-slate-500">
                  {isLoading ? 'Loading recent transactions...' : 'No transactions yet.'}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">Quick Actions</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {shortcuts.map((item) => (
                <Link
                  key={item.title}
                  to={item.to}
                  className="group rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-center transition hover:border-emerald-200 hover:bg-white hover:shadow-sm"
                >
                  <p className="text-lg">{item.icon}</p>
                  <p className="mt-2 text-sm font-semibold text-slate-700 group-hover:text-slate-950">{item.title}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-950">How to Use</h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                1. Add expenses regularly for accurate visibility.
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                2. Set category budgets to avoid surprises.
              </div>
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                3. Review insights weekly and adjust spending.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}