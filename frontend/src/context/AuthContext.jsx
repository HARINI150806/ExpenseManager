import { createContext, useMemo, useState } from 'react'
import { clearToken, getToken, setToken } from '../utils/storage'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, updateToken] = useState(getToken())

  const value = useMemo(() => ({
    isAuthenticated: Boolean(token),
    token,
    login: (newToken) => {
      setToken(newToken)
      updateToken(newToken)
    },
    logout: () => {
      clearToken()
      updateToken(null)
    },
  }), [token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
