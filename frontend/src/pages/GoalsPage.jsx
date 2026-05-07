import { useEffect, useState } from 'react'
import GoalForm from '../components/GoalForm'
import GoalCard from '../components/GoalCard'
import IncomeSetupModal from '../components/IncomeSetupModal'
import { goalService } from '../services/goalService'

export default function GoalsPage() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [monthlyIncome, setMonthlyIncome] = useState(null)
  const [showIncomeModal, setShowIncomeModal] = useState(false)
  const [incomeLoading, setIncomeLoading] = useState(true)

  useEffect(() => {
    loadGoals()
    checkIncome()
  }, [refreshKey])

  const checkIncome = async () => {
    setIncomeLoading(true)
    try {
      const income = await goalService.getMonthlyIncome()
      if (!Number.isFinite(income) || income <= 0) {
        setMonthlyIncome(null)
        setShowIncomeModal(true)
      } else {
        setMonthlyIncome(income)
        setShowIncomeModal(false)
      }
    } catch (error) {
      // Income not set, show modal
      setShowIncomeModal(true)
    } finally {
      setIncomeLoading(false)
    }
  }

  const loadGoals = async () => {
    setLoading(true)
    try {
      const data = await goalService.getGoals()
      setGoals(Array.isArray(data) ? data : [])
    } catch (error) {
      setGoals([])
    } finally {
      setLoading(false)
    }
  }

  const handleGoalAdded = () => {
    setRefreshKey((prev) => prev + 1)
    setShowForm(false)
  }

  const handleIncomeSet = () => {
    checkIncome()
  }

  const activeGoals = goals.filter((g) => g.status === 'ACTIVE')
  const completedGoals = goals.filter((g) => g.status === 'COMPLETED')

  return (
    <>
      <IncomeSetupModal isOpen={showIncomeModal} onClose={() => setShowIncomeModal(false)} onIncomeSet={handleIncomeSet} />

      <div className="space-y-6">
        <div className="rounded-[2rem] border border-green-200/30 bg-gradient-to-r from-slate-950 via-slate-900 to-green-950 px-6 py-5 text-white shadow-[0_28px_80px_-32px_rgba(15,23,42,0.5)]">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex rounded-full border border-green-400/30 bg-green-500/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-green-300">
              Savings goals
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Financial Goals</h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Set personal savings targets and track your progress. Get insights on how much you need to save monthly to reach your goals.
              {monthlyIncome !== null && <span className="text-green-300"> (Monthly Income: ₹{monthlyIncome.toLocaleString('en-IN')})</span>}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          <div className="space-y-4">
            {loading && (
              <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-green-600" />
                <p className="text-sm font-medium text-slate-600">Loading your goals...</p>
              </div>
            )}

            {!loading && goals.length === 0 && (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-white p-10 text-center">
                <p className="text-4xl">🎯</p>
                <h3 className="mt-3 text-lg font-bold text-slate-900">No goals yet</h3>
                <p className="mt-2 text-sm text-slate-500">Create your first savings goal to get started on your financial journey.</p>
              </div>
            )}

            {!loading && activeGoals.length > 0 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">Active Goals ({activeGoals.length})</h2>
                  <div className="mt-3 space-y-4">
                    {activeGoals.map((goal) => (
                      <GoalCard key={goal.id} goal={goal} onRefresh={() => setRefreshKey((prev) => prev + 1)} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {!loading && completedGoals.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-950">Completed Goals ({completedGoals.length})</h2>
                <div className="space-y-4">
                  {completedGoals.map((goal) => (
                    <GoalCard key={goal.id} goal={goal} onRefresh={() => setRefreshKey((prev) => prev + 1)} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            {!showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="w-full rounded-[2rem] border border-dashed border-green-300 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-green-400 hover:shadow-lg"
                type="button"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">New goal</p>
                <h3 className="mt-1.5 text-xl font-bold text-slate-950">Create savings goal</h3>
                <p className="mt-2 text-sm text-slate-500">Set a target and track your progress.</p>
                <div className="mt-3 inline-flex rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white">
                  + Add Goal
                </div>
              </button>
            ) : (
              <GoalForm onGoalAdded={handleGoalAdded} onCancel={() => setShowForm(false)} />
            )}

            <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-600">Tips</p>
              <h3 className="mt-1.5 text-xl font-bold text-slate-950">Smart saving</h3>
              <div className="mt-4 space-y-2.5">
                {[
                  'Break large goals into smaller milestones.',
                  'Update progress weekly for motivation.',
                  'Use monthly needed amount as a guide.',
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
          </aside>
        </div>
      </div>
    </>
  )
}
