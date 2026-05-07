import api from '../api/client'

const API_BASE_URL = '/expenses'

export const expenseService = {
  getAllExpenses: async () => {
    const response = await api.get(API_BASE_URL)
    return response.data
  },

  getExpenseById: async (id) => {
    const response = await api.get(`${API_BASE_URL}/${id}`)
    return response.data
  },

  createExpense: async (expenseData) => {
    const response = await api.post(API_BASE_URL, expenseData)
    return response.data
  },

  updateExpense: async (id, expenseData) => {
    const response = await api.put(`${API_BASE_URL}/${id}`, expenseData)
    return response.data
  },

  deleteExpense: async (id) => {
    await api.delete(`${API_BASE_URL}/${id}`)
  },

  filterExpenses: async (category = null, from = null, to = null) => {
    const params = new URLSearchParams()
    if (category) params.append('category', category)
    if (from) params.append('from', from)
    if (to) params.append('to', to)

    const response = await api.get(`${API_BASE_URL}/filter?${params.toString()}`)
    return response.data
  },

  generateRecurringExpenses: async () => {
    const response = await api.post(`${API_BASE_URL}/recurring/generate`)
    return response.data
  },

  getRecurringTemplates: async () => {
    const response = await api.get(`${API_BASE_URL}/recurring/templates`)
    return response.data
  },

  updateRecurringTemplateStatus: async (id, active) => {
    const response = await api.put(`${API_BASE_URL}/recurring/templates/${id}/status`, { active })
    return response.data
  },
}
