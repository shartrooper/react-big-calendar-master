// Authentication utilities for calendar app

const AUTH_STORAGE_KEY = 'calendarAuth'
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds

export interface AuthSession {
  authenticated: boolean
  timestamp: number
  expiresAt: number
}

/**
 * Check if user is currently authenticated and session is still valid
 */
export const isAuthenticated = (): boolean => {
  try {
    const storedSession = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!storedSession) return false

    const session: AuthSession = JSON.parse(storedSession)
    const now = Date.now()

    // Check if session has expired
    if (now > session.expiresAt) {
      // Session expired, remove it
      clearAuthSession()
      return false
    }

    return session.authenticated
  } catch (error) {
    console.error('Error checking authentication:', error)
    clearAuthSession() // Clear corrupted session
    return false
  }
}

/**
 * Save authentication session to localStorage
 */
export const saveAuthSession = (): void => {
  const now = Date.now()
  const session: AuthSession = {
    authenticated: true,
    timestamp: now,
    expiresAt: now + SESSION_DURATION,
  }

  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  } catch (error) {
    console.error('Error saving auth session:', error)
  }
}

/**
 * Clear authentication session from localStorage
 */
export const clearAuthSession = (): void => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch (error) {
    console.error('Error clearing auth session:', error)
  }
}

/**
 * Get session info (for debugging/display)
 */
export const getSessionInfo = (): AuthSession | null => {
  try {
    const storedSession = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!storedSession) return null

    return JSON.parse(storedSession)
  } catch (error) {
    console.error('Error getting session info:', error)
    return null
  }
}

/**
 * Get time remaining in current session (in milliseconds)
 */
export const getSessionTimeRemaining = (): number => {
  const session = getSessionInfo()
  if (!session) return 0

  const now = Date.now()
  return Math.max(0, session.expiresAt - now)
}

/**
 * Validate password - follows same pattern as token configuration
 */
export const validatePassword = (password: string): boolean => {
  const envPassword = import.meta.env.VITE_CALENDAR_PASSWORD
  const isDevelopment = import.meta.env.DEV

  // Check environment variable first, fallback to default (dev only)
  const validPassword = envPassword || isDevelopment

  if (!validPassword) {
    console.error('VITE_CALENDAR_PASSWORD environment variable is not configured for production')
    return false
  }

  // In development, allow empty password to bypass
  if (isDevelopment && !password) {
    return true
  }

  return password === validPassword
}

/**
 * Check if authentication is properly configured
 */
export const isAuthConfigured = (): boolean => {
  const isDevelopment = import.meta.env.DEV
  const hasPassword = !!import.meta.env.VITE_CALENDAR_PASSWORD

  // In development, we allow fallback to default
  // In production, we require VITE_CALENDAR_PASSWORD
  return isDevelopment || hasPassword
}

/**
 * Get authentication configuration info
 */
export const getAuthConfigInfo = (): string => {
  const isDevelopment = import.meta.env.DEV
  const hasPassword = !!import.meta.env.VITE_CALENDAR_PASSWORD

  if (isDevelopment) {
    return hasPassword
      ? 'Development: using VITE_CALENDAR_PASSWORD'
      : 'Development: using default password (calendar2024)'
  }

  return hasPassword ? 'Production: using VITE_CALENDAR_PASSWORD' : 'Production: VITE_CALENDAR_PASSWORD not configured'
}
