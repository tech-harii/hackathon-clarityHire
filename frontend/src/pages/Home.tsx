import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from '../api/client'

export default function Home() {
  const [health, setHealth] = useState<string | null>(null)

  useEffect(() => {
    api.health().then((r) => setHealth(r ?? 'Backend unreachable'))
  }, [])

  return (
    <div className="page home">
      <h1>clarityHire</h1>
      <p className="tagline">
        Full-stack hiring: React frontend, FastAPI backend, SQLite & MongoDB.
      </p>
      <p className="muted">API health: {health ?? '…'}</p>
      <div className="actions" style={{ gap: '12px' }}>
        <Link to="/jobs" className="btn btn-primary">View jobs</Link>
        <Link to="/applicants" className="btn btn-secondary" style={{ display: 'none' }}>View applicants</Link>
        <Link to="/recruiter-dashboard" className="btn btn-secondary" style={{ marginLeft: 'auto' }}>Recruiter Dashboard</Link>
      </div>
    </div>
  )
}
