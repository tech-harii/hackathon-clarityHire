import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const JobDescription: React.FC = () => {
  const navigate = useNavigate()
  const [id, setId] = useState<string>('JD-' + Date.now())
  const [createdAt, setCreatedAt] = useState<string>(new Date().toISOString())
  const [majorTech, setMajorTech] = useState<string>('')
  const [submitted, setSubmitted] = useState<boolean>(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = { id, createdAt, majorTech }
    const arr = JSON.parse(localStorage.getItem('job_descriptions') || '[]')
    arr.push(payload)
    localStorage.setItem('job_descriptions', JSON.stringify(arr))
    setSubmitted(true)
  }

  const handleCancel = () => {
    navigate('/dashboard')
  }

  useEffect(() => {
    // initialize id if route re-mounted
    setId('JD-' + Date.now())
    setCreatedAt(new Date().toISOString())
  }, [])

  return (
    <div className="page">
      <div className="page-header">
        <h1>Job Description</h1>
      </div>
      <div className="card panel" style={{ maxWidth: 700 }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label>ID</label>
              <input value={id} readOnly style={{ width:'100%' }} />
            </div>
            <div style={{ flex: '1 1 200px' }}>
              <label>Created At</label>
              <input value={createdAt} readOnly style={{ width:'100%' }} />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label>Major Tech Stack (comma separated)</label>
            <input value={majorTech} onChange={(e)=>setMajorTech(e.target.value)} placeholder="e.g. Java, Python, AI" style={{ width:'100%' }} />
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-primary" type="submit">Submit</button>
            <button className="btn btn-secondary" type="button" onClick={handleCancel} style={{ marginLeft: 8 }}>Cancel</button>
          </div>
        </form>
        {submitted && <div className="muted" style={{ marginTop: 8 }}>Job Description created and saved locally.</div>}
      </div>
    </div>
  )
}

export default JobDescription
