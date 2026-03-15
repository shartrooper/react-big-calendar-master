import { FC, useState, useEffect } from 'react'

interface LoginModalProps {
  onLogin: (password: string) => void
  error?: string
}

const LoginModal: FC<LoginModalProps> = ({ onLogin, error }) => {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password.trim() || import.meta.env.DEV) {
      onLogin(password.trim() || '')
    }
  }

  useEffect(() => {
    const input = document.getElementById('password-input')
    if (input) input.focus()
  }, [])

  return (
    <div className='login-overlay'>
      <div className='login-modal'>
        <div className='login-header'>
          <h2>🔐 Calendar Access Required</h2>
          <p>Please enter the password to access the calendar application.</p>
        </div>

        <form onSubmit={handleSubmit} className='login-form'>
          <div className='password-field'>
            <label htmlFor='password-input'>Password</label>
            <div className='password-input-container'>
              <input
                id='password-input'
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder='Enter password'
                className={error ? 'error' : ''}
                autoComplete='current-password'
              />
              <button
                type='button'
                className='password-toggle'
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️‍🗨️' : '👁️'}
              </button>
            </div>
          </div>

          {error && <div className='login-error'>❌ {error}</div>}

          <div className='login-actions'>
            <button 
              type='submit' 
              className='login-button' 
              disabled={!import.meta.env.DEV && !password.trim()}
            >
              {import.meta.env.DEV && !password.trim() ? 'Dev Login (Bypass)' : 'Access Calendar'}
            </button>
          </div>
        </form>

        <div className='login-footer'>
          <small>Session will be saved for 7 days</small>
        </div>
      </div>
    </div>
  )
}

export default LoginModal
