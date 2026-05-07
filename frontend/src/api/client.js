import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
})

const MAX_RETRIES = 2
const RETRY_DELAY_MS = 600

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const isRetryableStatus = (status) => status === 429 || status >= 500

const shouldRetryRequest = (error) => {
  const method = error.config?.method?.toLowerCase()
  const status = error.response?.status
  const networkError = !error.response || error.code === 'ECONNABORTED'

  // Retry safe/idempotent reads only.
  if (method !== 'get') {
    return false
  }

  return networkError || isRetryableStatus(status)
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('expense_access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config || {}
    config.__retryCount = config.__retryCount || 0

    if (shouldRetryRequest(error) && config.__retryCount < MAX_RETRIES) {
      config.__retryCount += 1
      await wait(RETRY_DELAY_MS * config.__retryCount)
      return api(config)
    }

    // Handle 401/403 (token expired or unauthorized) or backend unavailable
    if (error.response?.status === 401 || error.response?.status === 403 || error.code === 'ECONNABORTED' || !error.response) {
      localStorage.removeItem('expense_access_token')
      
      // Only redirect if we're not already on login/signup page
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
        // Use React Router navigation instead of page reload
        const event = new CustomEvent('unauthorized')
        window.dispatchEvent(event)
      }
    }
    return Promise.reject(error)
  }
)

export default api
