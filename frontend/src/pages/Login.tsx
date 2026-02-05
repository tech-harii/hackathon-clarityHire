import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

type LoginResponse = {
  registration_numb: number
  userName: string
  first_name: string
  last_name: string
  privilege: string
  gender: string | null
  profile_photo_id: string | null
}

export default function Login() {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      redirectBasedOnPrivilege()
    }
  }, [])

  const redirectBasedOnPrivilege = () => {
    const userData = localStorage.getItem('user_data')
    if (userData) {
      try {
        const user = JSON.parse(userData)
        if (user.privilege === 'admin') {
          navigate('/admin-dashboard', { replace: true })
        } else if (user.privilege === 'Recruiter') {
          navigate('/recruiter-dashboard', { replace: true })
        } else {
          navigate('/candidate/home', { replace: true })
        }
      } catch {
        localStorage.removeItem('user_data')
        localStorage.removeItem('auth_token')
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (!userId.trim()) {
      setError('Please enter your user ID')
      setLoading(false)
      return
    }

    if (!password) {
      setError('Please enter your password')
      setLoading(false)
      return
    }

    try {
      console.log('Attempting login with:', { userName: userId.trim() })
      
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ userName: userId.trim(), password }),
      })

      console.log('Response status:', response.status)

      if (!response.ok) {
        let errorMessage = 'Login failed'
        try {
          const errData = await response.json()
          errorMessage = errData.detail || errData.message || errorMessage
        } catch {
          errorMessage = `Server error (${response.status})`
        }
        throw new Error(errorMessage)
      }

      const data: LoginResponse = await response.json()
      console.log('Login successful:', { userName: data.userName, privilege: data.privilege })
      
      localStorage.setItem('auth_token', 'logged-in')
      localStorage.setItem('user_data', JSON.stringify(data))
      
      if (data.privilege === 'admin') {
        navigate('/admin-dashboard', { replace: true })
      } else if (data.privilege === 'Recruiter') {
        navigate('/recruiter-dashboard', { replace: true })
      } else {
        navigate('/candidate/home', { replace: true })
      }
      
      window.location.reload()
    } catch (err) {
      console.error('Login error:', err)
      setError(err instanceof Error ? err.message : 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page login-page">
      <div className="card login-card">
        <h1>ClarityHire</h1>
        <p className="login-subtitle">Sign in to your account</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label>
            User ID
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter user name"
              required
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              autoComplete="current-password"
            />
          </label>
          {error && <p className="error-message">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="register-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
        
        <div className="demo-accounts">
          <p className="demo-title">Demo Accounts:</p>
          <p>admin / pass123</p>
          <p>recruiter / pass123</p>
          <p>user1 / pass123</p>
        </div>
      </div>
    </div>
  )
}
