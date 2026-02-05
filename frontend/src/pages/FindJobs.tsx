import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/findjobs.css'

type Job = {
  id: number
  title: string
  department: string
  description: string
  location: string
  job_type: string
  company_logo: string
  tech_stack: string
  created_at: string
}

const FindJobs: React.FC = () => {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<Job[]>([])
  const [appliedJobIds, setAppliedJobIds] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterLocation, setFilterLocation] = useState('All')
  const [filterType, setFilterType] = useState('All')

  useEffect(() => {
    fetchJobs()
    fetchMyApplications()
  }, [])

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/v1/jobs')
      if (res.ok) {
        const data = await res.json()
        setJobs(data)
      } else {
        setError('Failed to load jobs')
      }
    } catch (err) {
      setError('Error connecting to server')
    } finally {
      setLoading(false)
    }
  }

  const fetchMyApplications = async () => {
    const userData = localStorage.getItem('user_data')
    if (!userData) return
    
    const user = JSON.parse(userData)
    if (!user.registration_numb) return

    try {
      const res = await fetch(`/api/v1/applications?registration_numb=${user.registration_numb}`)
      if (res.ok) {
        const data = await res.json()
        setAppliedJobIds(data.map((app: { job_id: number }) => app.job_id))
      }
    } catch (err) {
      console.error('Failed to fetch applications', err)
    }
  }

  const handleApply = async (jobId: number) => {
    const userData = localStorage.getItem('user_data')
    if (!userData) {
      navigate('/login')
      return
    }
    
    const user = JSON.parse(userData)
    if (!user.registration_numb) {
      navigate('/login')
      return
    }

    try {
      const res = await fetch(`/api/v1/applications?registration_numb=${user.registration_numb}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId }),
      })

      if (res.ok) {
        alert('Applied successfully!')
        setAppliedJobIds([...appliedJobIds, jobId])
        if (confirm('Application successful! Would you like to go back to your dashboard?')) {
          navigate('/candidate/home')
        }
      } else {
        const err = await res.json()
        alert(err.detail || 'Failed to apply')
      }
    } catch (err) {
      console.error(err)
      alert('Failed to apply')
    }
  }

  const filteredJobs = jobs.filter(job => {
    const query = searchQuery.toLowerCase()
    const matchesSearch = !query || 
      job.title.toLowerCase().includes(query) ||
      job.department.toLowerCase().includes(query) ||
      job.tech_stack.toLowerCase().includes(query)
    const matchesLocation = filterLocation === 'All' || job.location === filterLocation
    const matchesType = filterType === 'All' || job.job_type === filterType
    return matchesSearch && matchesLocation && matchesType
  })

  const locations = [...new Set(jobs.map(j => j.location))]
  const jobTypes = [...new Set(jobs.map(j => j.job_type))]

  if (loading) {
    return (
      <div className="findjobs-page page">
        <h1>Find Jobs</h1>
        <p>Loading jobs...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="findjobs-page page">
        <h1>Find Jobs</h1>
        <p className="error">{error}</p>
      </div>
    )
  }

  return (
    <div className="findjobs-page page">
      <div className="page-header">
        <h1>Find Jobs</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/candidate/home')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>

      <div className="filters-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search by job title, department, or technology..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)}>
          <option value="All">All Locations</option>
          {locations.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="All">All Types</option>
          {jobTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="jobs-table-container">
        {filteredJobs.length === 0 ? (
          <p className="no-jobs">No jobs found matching your criteria.</p>
        ) : (
          <table className="jobs-table">
            <thead>
              <tr>
                <th className="logo-col">Logo</th>
                <th className="id-col">Job ID</th>
                <th className="title-col">Job Title</th>
                <th className="tech-col">Technology Stack</th>
                <th className="desc-col">Job Description</th>
                <th className="action-col">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job) => (
                <tr key={job.id}>
                  <td className="logo-col">
                    <img 
                      src={job.company_logo || 'https://ui-avatars.com/api/?name=Company&background=6366f1&color=fff'} 
                      alt="Company Logo" 
                      className="company-logo"
                    />
                  </td>
                  <td className="id-col">JOB-{job.id}</td>
                  <td className="title-col">
                    <div className="job-title-cell">
                      <span className="job-title">{job.title}</span>
                      <span className="job-meta">{job.department} • {job.location} • {job.job_type}</span>
                    </div>
                  </td>
                  <td className="tech-col">
                    <div className="tech-stack">
                      {job.tech_stack.split(',').map((tech, index) => (
                        <span key={index} className="tech-badge">{tech.trim()}</span>
                      ))}
                    </div>
                  </td>
                  <td className="desc-col">
                    <div className="job-description">
                      {job.description.length > 150 
                        ? job.description.substring(0, 150) + '...' 
                        : job.description}
                    </div>
                  </td>
                  <td className="action-col">
                    {appliedJobIds.includes(job.id) ? (
                      <button className="btn btn-applied" disabled>
                        Applied
                      </button>
                    ) : (
                      <button className="btn btn-apply" onClick={() => handleApply(job.id)}>
                        Apply Job
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default FindJobs
