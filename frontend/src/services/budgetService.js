import api from '../api/client'

export const budgetService = {
  createBudget: async (category, limitAmount, monthYear) => {
    const response = await api.post('/budgets', {
      category,
      limitAmount,
      monthYear,
    })
    return response.data
  },

  getBudgets: async (monthYear) => {
    const response = await api.get('/budgets', {
      params: { monthYear },
    })
    return response.data
  },

  updateBudget: async (id, limitAmount) => {
    const response = await api.put(`/budgets/${id}`, {
      limitAmount,
    })
    return response.data
  },

  deleteBudget: async (id) => {
    await api.delete(`/budgets/${id}`)
  },

  getBudgetStatuses: async (monthYear) => {
    const response = await api.get('/budgets/status/all', {
      params: { monthYear },
    })
    return response.data
  },

  getBudgetSuggestions: async (monthYear) => {
    const response = await api.get('/budgets/suggestions', {
      params: { monthYear },
    })
    return response.data
  },
}
