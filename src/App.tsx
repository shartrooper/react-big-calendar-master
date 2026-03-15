import { FC, useEffect, useState } from 'react'
import TeamCalendar from './components/TeamCalendar'
import LoginModal from './components/LoginModal'
import configManager from './config/config'
import {
  isAuthenticated,
  saveAuthSession,
  validatePassword,
  clearAuthSession,
  isAuthConfigured,
  getAuthConfigInfo,
} from './utils/auth'
import './App.css'

const App: FC = () => {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    isLoading: true,
    error: '',
  })

  // Check authentication status on app startup
  useEffect(() => {
    const checkAuth = () => {
      // Check if auth is properly configured
      if (!isAuthConfigured()) {
        console.warn('⚠️ Authentication not configured properly:', getAuthConfigInfo())
      } else {
        console.log('✅ Authentication configured:', getAuthConfigInfo())
      }

      const authenticated = isAuthenticated()
      setAuthState({
        isAuthenticated: authenticated,
        isLoading: false,
        error: '',
      })
    }

    checkAuth()
  }, [])

  // Debug environment variables and config on startup
  useEffect(() => {
    // Only run token test if authenticated
    if (authState.isAuthenticated && configManager.isConfigured()) {
      console.log('Testing token fetch...')
      configManager
        .getAccessToken()
        .then(token => {
          console.log('✅ Successfully fetched token:', token.substring(0, 20) + '...')
        })
        .catch(error => {
          console.error('❌ Failed to fetch token:', error)
          if (import.meta.env.DEV) {
            console.log('💡 Development tip: Create a token.json file in the public directory with your token data')
          }
        })
    } else if (!configManager.isConfigured() && authState.isAuthenticated) {
      console.warn('⚠️ Token source not configured')
    }
  }, [authState.isAuthenticated])

  // Handle login attempt
  const handleLogin = (password: string) => {
    if (validatePassword(password)) {
      saveAuthSession()
      setAuthState({
        isAuthenticated: true,
        isLoading: false,
        error: '',
      })
    } else {
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        error: 'Invalid password. Please try again.',
      })
    }
  }

  // Handle logout (for development/debugging)
  const handleLogout = () => {
    clearAuthSession()
    setAuthState({
      isAuthenticated: false,
      isLoading: false,
      error: '',
    })
  }

  // Show loading state briefly
  if (authState.isLoading) {
    return (
      <div className='app-container'>
        <div className='app-loading'>
          <h2>Loading Calendar...</h2>
        </div>
      </div>
    )
  }

  // Show login if not authenticated
  if (!authState.isAuthenticated) {
    return (
      <div className='app-container'>
        <LoginModal onLogin={handleLogin} error={authState.error} />
      </div>
    )
  }

  // Show main app if authenticated
  return (
    <div className='app-container'>
      {/* Dev logout button - remove in production */}
      {import.meta.env.DEV && (
        <button onClick={handleLogout} className='dev-logout-btn' title='Development logout - remove in production'>
          🚪 Logout (Dev)
        </button>
      )}
      <TeamCalendar />
    </div>
  )
}

export default App
