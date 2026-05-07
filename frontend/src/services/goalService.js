import api from '../api/client'

const normalizeIncomeValue = (payload) => {
  if (payload == null) return 0
  if (typeof payload === 'number') return payload

  const value = typeof payload === 'object' ? payload.monthlyIncome : payload
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export const goalService = {
  createGoal: async (name, description, targetAmount, targetDate, icon) => {
    const response = await api.post('/goals', {
      name,
      description,
      targetAmount,
      targetDate,
      icon,
    })
    return response.data
  },

  getGoals: async () => {
    const response = await api.get('/goals')
    return response.data
  },

  getActiveGoals: async () => {
    const response = await api.get('/goals/active')
    return response.data
  },

  getGoal: async (id) => {
    const response = await api.get(`/goals/${id}`)
    return response.data
  },

  getGoalProgress: async (id) => {
    const response = await api.get(`/goals/${id}/progress`)
    return response.data
  },

  updateGoal: async (id, name, description, targetAmount, targetDate, icon) => {
    const response = await api.put(`/goals/${id}`, {
      name,
      description,
      targetAmount,
      targetDate,
      icon,
    })
    return response.data
  },

  updateGoalProgress: async (id, savedAmount) => {
    const response = await api.put(`/goals/${id}/progress`, {
      savedAmount,
    })
    return response.data
  },

  deleteGoal: async (id) => {
    await api.delete(`/goals/${id}`)
  },

  getMonthlyIncome: async () => {
    const response = await api.get('/user/income')
    return normalizeIncomeValue(response.data)
  },

  setMonthlyIncome: async (monthlyIncome) => {
    const response = await api.post('/user/income', {
      monthlyIncome,
    })
    return normalizeIncomeValue(response.data)
  },
}
