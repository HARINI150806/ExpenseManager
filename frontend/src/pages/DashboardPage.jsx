import { useEffect, useMemo, useState } from 'react'
import StatCard from '../components/common/StatCard'
import { budgetService } from '../services/budgetService'
import { expenseService } from '../services/expenseService'

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

export default function DashboardPage() {
  const [expenses, setExpenses] = useState([])
  const [budgetStatuses, setBudgetStatuses] = useState([])
  const [loading, setLoading] = useState(true)

  const monthYear = useMemo(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  }, [])

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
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
        setLoading(false)
      }
    }

    loadData()
  }, [monthYear])

  const currentMonthExpenses = useMemo(
    () => expenses.filter((item) => item.date?.startsWith(monthYear)),
    [expenses, monthYear]
  )

  const previousMonthKey = useMemo(() => {
    const [year, month] = monthYear.split('-').map(Number)
    const date = new Date(year, month - 2, 1)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  }, [monthYear])

  const previousMonthTotal = useMemo(
    () => expenses
      .filter((item) => item.date?.startsWith(previousMonthKey))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [expenses, previousMonthKey]
  )

  const currentMonthTotal = useMemo(
    () => currentMonthExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [currentMonthExpenses]
  )

  const categoryTotals = useMemo(
    () => currentMonthExpenses.reduce((acc, item) => {
      const key = item.category || 'OTHER'
      acc[key] = (acc[key] || 0) + Number(item.amount || 0)
      return acc
    }, {}),
    [currentMonthExpenses]
  )

  const topCategoryEntry = useMemo(
    () => Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0] || ['N/A', 0],
    [categoryTotals]
  )

  const totalBudgetLimit = useMemo(
    () => budgetStatuses.reduce((sum, item) => sum + Number(item.limitAmount || 0), 0),
    [budgetStatuses]
  )

  const totalBudgetSpent = useMemo(
    () => budgetStatuses.reduce((sum, item) => sum + Number(item.spent || 0), 0),
    [budgetStatuses]
  )

  const budgetRemaining = Math.max(totalBudgetLimit - totalBudgetSpent, 0)
  const weeklyAverage = currentMonthTotal / Math.max(1, 4)

  const trendPct = previousMonthTotal > 0
    ? ((currentMonthTotal - previousMonthTotal) / previousMonthTotal) * 100
    : 0

  const actions = useMemo(() => {
    const list = []
    if (budgetStatuses.some((b) => b.exceeded)) {
      list.push('Review categories that exceeded budget limits')
    }
    if (budgetStatuses.some((b) => !b.exceeded && Number(b.percentageUsed || 0) >= 80)) {
      list.push('Adjust spending for categories nearing 80% usage')
    }
    if (currentMonthExpenses.some((e) => e.recurring)) {
      list.push('Review recurring expenses for optimization opportunities')
    }
    if (list.length === 0) {
      list.push('Great control this month, maintain current spending rhythm')
      list.push('Add budgets for new categories if needed')
    }
    return list.slice(0, 3)
  }, [budgetStatuses, currentMonthExpenses])

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-green-200/30 bg-gradient-to-r from-slate-950 via-slate-900 to-green-950 px-6 py-5 text-white shadow-[0_28px_80px_-32px_rgba(15,23,42,0.5)]">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex rounded-full border border-green-400/30 bg-green-500/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-green-300">
            Overview
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            {loading
              ? 'Syncing your latest expenses and budgets...'
              : `Month ${monthYear}: ${currentMonthExpenses.length} transactions tracked with ${formatCurrency(currentMonthTotal)} spent.`}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total This Month"
          value={loading ? 'Loading...' : formatCurrency(currentMonthTotal)}
        />
        <StatCard
          label="Top Category"
          value={loading ? 'Loading...' : `${topCategoryEntry[0]} (${formatCurrency(topCategoryEntry[1])})`}
        />
        <StatCard
          label="Savings Potential"
          value={loading ? 'Loading...' : formatCurrency(budgetRemaining)}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Insights preview</p>
              <h2 className="mt-2 text-xl font-bold text-slate-950">Spending rhythm</h2>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${trendPct > 0 ? 'bg-rose-50 text-rose-700' : 'bg-green-50 text-green-700'}`}>
              {loading ? '...' : `${trendPct >= 0 ? '+' : ''}${trendPct.toFixed(1)}% vs last month`}
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Weekly average</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">
                {loading ? 'Loading...' : formatCurrency(weeklyAverage)}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Largest category</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">
                {loading ? 'Loading...' : topCategoryEntry[0]}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Budget remaining</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">
                {loading ? 'Loading...' : formatCurrency(budgetRemaining)}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
            {loading
              ? 'Calculating distribution...'
              : Object.entries(categoryTotals).length > 0
                ? `Current month spread: ${Object.entries(categoryTotals)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 3)
                  .map(([category, amount]) => `${category} ${formatCurrency(amount)}`)
                  .join(' • ')}`
                : 'No spending distribution available yet for this month.'}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">Today</p>
          <h2 className="mt-2 text-xl font-bold text-slate-950">Action list</h2>
          <div className="mt-5 space-y-3">
            {(loading ? ['Preparing actions...'] : actions).map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl bg-green-50 px-4 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-200 text-sm font-semibold text-green-800">
                  ✓
                </span>
                <p className="text-sm font-medium text-slate-700">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
