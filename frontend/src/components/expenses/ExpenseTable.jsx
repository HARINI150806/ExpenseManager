import { useState } from 'react'

const categoryColors = {
  FOOD: 'bg-orange-100 text-orange-700 border border-orange-300',
  TRAVEL: 'bg-blue-100 text-blue-700 border border-blue-300',
  BILLS: 'bg-red-100 text-red-700 border border-red-300',
  SHOPPING: 'bg-pink-100 text-pink-700 border border-pink-300',
  HEALTH: 'bg-emerald-100 text-emerald-700 border border-emerald-300',
  ENTERTAINMENT: 'bg-purple-100 text-purple-700 border border-purple-300',
  OTHER: 'bg-slate-100 text-slate-700 border border-slate-300',
}

const categoryEmojis = {
  FOOD: '🍽️',
  TRAVEL: '✈️',
  BILLS: '📄',
  SHOPPING: '🛍️',
  HEALTH: '🏥',
  ENTERTAINMENT: '🎬',
  OTHER: '📦',
}

export default function ExpenseTable({ expenses, onEdit, onDelete, isLoading }) {
  const [sortBy, setSortBy] = useState('date')
  const [sortOrder, setSortOrder] = useState('desc')

  const sortedExpenses = [...expenses].sort((a, b) => {
    let compareA
    let compareB

    if (sortBy === 'date') {
      compareA = new Date(a.date)
      compareB = new Date(b.date)
      return sortOrder === 'asc' ? compareA - compareB : compareB - compareA
    }

    if (sortBy === 'amount') {
      compareA = parseFloat(a.amount)
      compareB = parseFloat(b.amount)
      return sortOrder === 'asc' ? compareA - compareB : compareB - compareA
    }

    compareA = a.category.localeCompare(b.category)
    return sortOrder === 'asc' ? compareA : -compareA
  })

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
      return
    }

    setSortBy(field)
    setSortOrder('desc')
  }

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this expense?')) {
      onDelete(id)
    }
  }

  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-gradient-to-b from-slate-50 to-slate-100 p-12 text-center">
        <p className="mb-2 text-2xl">📭</p>
        <p className="font-medium text-slate-600">No expenses found yet</p>
        <p className="mt-1 text-sm text-slate-500">Start by adding a new expense to get started!</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md shadow-slate-200/50">
      <table className="w-full table-fixed">
        <colgroup>
          <col className="w-[16%]" />
          <col className="w-[34%]" />
          <col className="w-[18%]" />
          <col className="w-[14%]" />
          <col className="w-[18%]" />
        </colgroup>
        <thead className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100">
          <tr>
            <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600">
              <button
                onClick={() => handleSort('date')}
                className="flex items-center gap-2 text-sm font-bold text-slate-900 transition hover:text-green-600"
              >
                📅 Date {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </th>
            <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600">💰 Title</th>
            <th className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600">
              <button
                onClick={() => handleSort('category')}
                className="flex items-center gap-2 text-sm font-bold text-slate-900 transition hover:text-green-600"
              >
                🏷️ Category {sortBy === 'category' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </th>
            <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600">
              <button
                onClick={() => handleSort('amount')}
                className="flex w-full items-center justify-end gap-2 whitespace-nowrap text-sm font-bold text-slate-900 transition hover:text-green-600"
              >
                💵 Amount {sortBy === 'amount' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </th>
            <th className="px-4 py-3 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600">⚙️ Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {sortedExpenses.map((expense) => (
            <tr
              key={expense.id}
              className="border-l-4 border-transparent transition hover:border-l-green-500 hover:bg-green-50/40"
            >
              <td className="whitespace-nowrap px-4 py-3.5 text-sm font-medium text-slate-900">
                {new Date(expense.date).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </td>
              <td className="px-4 py-3.5">
                <div>
                  <p className="truncate text-sm font-semibold text-slate-900">{expense.title}</p>
                  {expense.recurring && (
                    <p className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      ↻ {expense.recurringFrequency || 'MONTHLY'}
                    </p>
                  )}
                </div>
              </td>
              <td className="px-4 py-3.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${categoryColors[expense.category] || categoryColors.OTHER}`}
                >
                  {categoryEmojis[expense.category] || '📦'}
                  {expense.category}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-right font-bold tabular-nums text-slate-900">
                <div className="flex w-full justify-end text-green-600">₹{parseFloat(expense.amount).toFixed(2)}</div>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-center">
                <div className="flex items-center justify-center gap-2 flex-wrap lg:flex-nowrap">
                  <button
                    onClick={() => onEdit(expense)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-100 px-2.5 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-200 hover:shadow-md active:scale-95 disabled:opacity-50"
                    disabled={isLoading}
                    type="button"
                  >
                    ✏️ <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-200 hover:shadow-md active:scale-95 disabled:opacity-50"
                    disabled={isLoading}
                    type="button"
                  >
                    🗑️ <span className="hidden sm:inline">Delete</span>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
