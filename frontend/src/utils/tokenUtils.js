// Decode JWT token to extract claims
export function decodeToken(token) {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Failed to decode token:', error)
    return null
  }
}

// Check if token is expired
export function isTokenExpired(token) {
  const decoded = decodeToken(token)
  if (!decoded || !decoded.exp) return true

  // exp is in seconds, convert to milliseconds
  const expiryTime = decoded.exp * 1000
  const currentTime = Date.now()

  return currentTime >= expiryTime
}

// Get remaining time in milliseconds
export function getTokenExpiryTime(token) {
  const decoded = decodeToken(token)
  if (!decoded || !decoded.exp) return 0

  const expiryTime = decoded.exp * 1000
  const currentTime = Date.now()
  const remainingTime = expiryTime - currentTime

  return Math.max(0, remainingTime)
}

// Check if token will expire in the next N minutes
export function willTokenExpireSoon(token, minutesThreshold = 5) {
  const remainingTime = getTokenExpiryTime(token)
  const thresholdMs = minutesThreshold * 60 * 1000

  return remainingTime > 0 && remainingTime <= thresholdMs
}
