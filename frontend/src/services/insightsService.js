import api from '../api/client'

export const insightsService = {
  getMlInsights: async () => {
    const response = await api.get('/insights/ml')
    return response.data
  },
}
