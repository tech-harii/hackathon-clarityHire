import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

const COUNTRIES = [
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'India',
  'Germany',
  'France',
  'Spain',
  'Italy',
  'Brazil',
  'Japan',
  'Other',
]

export default function Register() {
  const [first_name, setFirstName] = useState('')
  const [last_name, setLastName] = useState('')
  const [email_id, setEmailId] = useState('')
  const [password, setPassword] = useState('')
  const [country, setCountry] = useState(COUNTRIES[0])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await api.auth.register({
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        email_id: email_id.trim(),
        password,
        country,
      })
      navigate('/login')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page register-page">
      <div className="card register-card">
        <h1>New Registration</h1>
        <p className="muted">Create an account to get started.</p>

        <form onSubmit={handleSubmit} className="register-form">
          <label>
            First name
            <input
              type="text"
              value={first_name}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
          </label>
          <label>
            Last name
            <input
              type="text"
              value={last_name}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </label>
          <label>
            Email Id
            <input
              type="email"
              value={email_id}
              onChange={(e) => setEmailId(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label>
            Country
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Registering…' : 'Register'}
          </button>
        </form>

        <p className="login-link muted">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}
