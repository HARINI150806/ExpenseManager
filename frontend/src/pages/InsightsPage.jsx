import { useEffect, useState } from 'react'
import { insightsService } from '../services/insightsService'

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)

export default function InsightsPage() {
  const [insights, setInsights] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const priorityClass = (priority) => {
    if (priority === 'HIGH') return 'bg-rose-100 text-rose-700'
    if (priority === 'MEDIUM') return 'bg-amber-100 text-amber-700'
    return 'bg-emerald-100 text-emerald-700'
  }

  useEffect(() => {
    const loadInsights = async () => {
      setIsLoading(true)
      try {
        const data = await insightsService.getMlInsights()
        setInsights(data)
      } catch (error) {
        setInsights(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadInsights()
  }, [])

  return (
    <section className="space-y-6">
      <div className="rounded-[2rem] border border-slate-200/70 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-green-600">AI Insights</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Smart Analytics</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Real ML analytics from your backend model: linear regression forecasting and anomaly detection.
        </p>

        <div className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          Model: {isLoading ? 'Loading...' : insights?.modelName || 'Unavailable'}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="rounded-[1.5rem] bg-gradient-to-br from-slate-950 to-slate-800 p-5 text-white shadow-lg shadow-slate-900/10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-300">Monthly trend</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {isLoading
                ? 'Calculating trend...'
                : `${insights?.trendPercentage >= 0 ? '▲' : '▼'} ${Math.abs(insights?.trendPercentage || 0).toFixed(1)}% vs last month`}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Current: {formatCurrency(insights?.currentMonthTotal || 0)}
            </p>
          </div>

          <div className="rounded-[1.5rem] bg-gradient-to-br from-slate-950 to-slate-800 p-5 text-white shadow-lg shadow-slate-900/10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-300">Projection</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {isLoading
                ? 'Projecting month-end...'
                : `Estimated next month spend: ${formatCurrency(insights?.predictedNextMonthTotal || 0)}`}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Avg transaction: {formatCurrency(insights?.averageTransaction || 0)}
            </p>
          </div>

          <div className="rounded-[1.5rem] bg-gradient-to-br from-slate-950 to-slate-800 p-5 text-white shadow-lg shadow-slate-900/10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-green-300">Anomaly alert</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              {isLoading
                ? 'Scanning anomalies...'
                : insights?.anomalyTitle
                  ? `High spend detected: ${insights.anomalyTitle} at ${formatCurrency(insights.anomalyAmount || 0)}`
                  : 'No major anomaly found in your records.'}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Top category: {insights?.topCategory || 'N/A'} ({formatCurrency(insights?.topCategoryAmount || 0)})
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-950">Category Share (Current Month)</h2>
            <span className="text-sm text-slate-500">
              {isLoading ? 'Loading...' : `${insights?.transactionCount || 0} transactions`}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {isLoading && <p className="text-sm text-slate-500">Loading insights...</p>}

            {!isLoading && (!insights?.categoryShare || insights.categoryShare.length === 0) && (
              <p className="text-sm text-slate-500">No expense data found for current month.</p>
            )}

            {!isLoading && insights?.categoryShare?.map((item) => {
              const share = item.percentage || 0
              return (
                <div key={item.category}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{item.category}</span>
                    <span className="text-slate-600">{formatCurrency(item.amount)} ({share.toFixed(1)}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200">
                    <div className="h-2 rounded-full bg-green-500" style={{ width: `${Math.min(share, 100)}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {!isLoading && insights?.recommendationCards?.length > 0 && (
          <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-lg font-bold text-slate-950">Upgraded ML Recommendations</h2>
            <div className="mt-3 space-y-3">
              {insights.recommendationCards.map((item) => (
                <div key={`${item.type}-${item.title}`} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityClass(item.priority)}`}>
                      {item.priority}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{item.rationale}</p>
                  <p className="mt-2 text-sm font-medium text-slate-800">Action: {item.action}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Estimated monthly savings: {formatCurrency(item.estimatedMonthlySavings || 0)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isLoading && !insights?.recommendationCards?.length && insights?.recommendations?.length > 0 && (
          <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-lg font-bold text-slate-950">ML Recommendations</h2>
            <ul className="mt-3 space-y-2">
              {insights.recommendations.map((item) => (
                <li key={item} className="rounded-xl bg-white px-3 py-2 text-sm text-slate-600">
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
