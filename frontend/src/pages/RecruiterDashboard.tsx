import React, { useState, useEffect } from 'react'
import './RecruiterDashboard.css'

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

type JobApplication = {
  id: number
  job_id: number
  registration_numb: number
  status: string
  applied_at: string
  assessment_completed: boolean
  technical_score?: number
  psychometric_score?: number
  overall_score?: number
  job?: Job
}

type Candidate = {
  registration_numb: number
  first_name: string
  last_name: string
  email_id?: string
  applications: JobApplication[]
}

type Analytics = {
  total_applications: number
  completed_assessments: number
  pending_assessments: number
  average_score: number
}

const RecruiterDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'candidates' | 'jobs' | 'analytics'>('candidates')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchTech, setSearchTech] = useState('')
  const [showPostJobModal, setShowPostJobModal] = useState(false)
  const [newJob, setNewJob] = useState({
    title: '',
    department: '',
    description: '',
    location: 'Remote',
    job_type: 'Full-time',
    company_logo: '',
    tech_stack: '',
  })

  useEffect(() => {
    loadCandidates()
    loadJobs()
    loadAnalytics()
  }, [])

  const loadCandidates = async () => {
    try {
      const res = await fetch('/api/v1/candidates')
      if (res.ok) {
        const data = await res.json()
        setCandidates(data)
      }
    } catch (err) {
      console.error('Failed to load candidates', err)
    }
  }

  const loadJobs = async () => {
    try {
      const res = await fetch('/api/v1/jobs')
      if (res.ok) {
        const data = await res.json()
        setJobs(data)
      }
    } catch (err) {
      console.error('Failed to load jobs', err)
    }
  }

  const loadAnalytics = async () => {
    try {
      const res = await fetch('/api/v1/candidates/analytics')
      if (res.ok) {
        const data = await res.json()
        setAnalytics(data)
      }
    } catch (err) {
      console.error('Failed to load analytics', err)
    }
  }

  const searchCandidates = async () => {
    try {
      const params = new URLSearchParams()
      if (searchQuery) {
        const [first, ...rest] = searchQuery.split(' ')
        if (first) params.append('first_name', first)
        if (rest.length > 0) params.append('last_name', rest.join(' '))
      }
      if (searchTech) params.append('technology', searchTech)
      
      const res = await fetch(`/api/v1/candidates?${params}`)
      if (res.ok) {
        const data = await res.json()
        setCandidates(data)
      }
    } catch (err) {
      console.error('Failed to search candidates', err)
    }
  }

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/v1/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newJob),
      })
      
      if (res.ok) {
        alert('Job posted successfully!')
        setShowPostJobModal(false)
        setNewJob({ title: '', department: '', description: '', location: 'Remote', job_type: 'Full-time', company_logo: '', tech_stack: '' })
        loadJobs()
      } else {
        alert('Failed to post job')
      }
    } catch (err) {
      console.error('Failed to post job', err)
      alert('Failed to post job')
    }
  }

  const filteredCandidates = candidates.filter(c => {
    if (!searchQuery && !searchTech) return true
    const fullName = `${c.first_name} ${c.last_name}`.toLowerCase()
    const matchesName = searchQuery ? fullName.includes(searchQuery.toLowerCase()) : true
    const techMatch = searchTech
      ? c.applications.some(app => 
          app.job?.department?.toLowerCase().includes(searchTech.toLowerCase())
        )
      : true
    return matchesName && techMatch
  })

  const completedCount = analytics?.completed_assessments || 0
  const pendingCount = analytics?.pending_assessments || 0
  const totalCount = completedCount + pendingCount
  const completedPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0
  const pendingPercent = totalCount > 0 ? (pendingCount / totalCount) * 100 : 0

  return (
    <div className="recruiter-dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Recruiter Dashboard</h1>
        </div>
        <div className="header-right">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowPostJobModal(true)}
          >
            + Post New Job
          </button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={`nav-item ${activeTab === 'candidates' ? 'active' : ''}`}
          onClick={() => setActiveTab('candidates')}
        >
          Candidates
        </button>
        <button 
          className={`nav-item ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          Jobs
        </button>
        <button 
          className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'candidates' && (
          <div className="candidates-section">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Search by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <input
                type="text"
                placeholder="Technology/Department..."
                value={searchTech}
                onChange={(e) => setSearchTech(e.target.value)}
              />
              <button className="btn btn-primary" onClick={searchCandidates}>
                Search
              </button>
            </div>

            <div className="candidates-table-container">
              <table className="candidates-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Applied Jobs</th>
                    <th>Status</th>
                    <th>Assessment</th>
                    <th>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((candidate) => (
                    <React.Fragment key={candidate.registration_numb}>
                      {candidate.applications.map((app) => (
                        <tr key={`${candidate.registration_numb}-${app.id}`}>
                          <td>
                            <div className="candidate-name">
                              {candidate.first_name} {candidate.last_name}
                            </div>
                          </td>
                          <td>{candidate.email_id || '-'}</td>
                          <td>
                            <span className="job-badge">
                              {app.job?.title || `Job #${app.job_id}`}
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${app.status?.toLowerCase().replace(' ', '-')}`}>
                              {app.status}
                            </span>
                          </td>
                          <td>
                            {app.assessment_completed ? (
                              <span className="badge-completed">Completed</span>
                            ) : (
                              <span className="badge-pending">Pending</span>
                            )}
                          </td>
                          <td>
                            {app.overall_score !== undefined ? (
                              <span className="score-value">
                                {(app.overall_score * 100).toFixed(0)}%
                              </span>
                            ) : (
                              '-'
                            )}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              {filteredCandidates.length === 0 && (
                <p className="no-results">No candidates found.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="jobs-section">
            <div className="jobs-header">
              <h2>Posted Jobs</h2>
              <button 
                className="btn btn-primary"
                onClick={() => setShowPostJobModal(true)}
              >
                + Post New Job
              </button>
            </div>
            <div className="jobs-grid">
              {jobs.map((job) => (
                <div key={job.id} className="job-card">
                  <div className="job-card-header">
                    <h3>{job.title}</h3>
                    <span className="department-badge">{job.department}</span>
                  </div>
                  <p className="job-description">
                    {job.description.length > 150 
                      ? `${job.description.substring(0, 150)}...` 
                      : job.description}
                  </p>
                  <div className="job-card-footer">
                    <span className="job-date">
                      Posted: {new Date(job.created_at).toLocaleDateString()}
                    </span>
                    <span className="applications-count">
                      {candidates.filter(c => 
                        c.applications.some(a => a.job_id === job.id)
                      ).length} applicants
                    </span>
                  </div>
                </div>
              ))}
              {jobs.length === 0 && (
                <p className="no-results">No jobs posted yet.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && analytics && (
          <div className="analytics-section">
            <div className="analytics-cards">
              <div className="stat-card">
                <div className="stat-value">{analytics.total_applications}</div>
                <div className="stat-label">Total Applications</div>
              </div>
              <div className="stat-card completed">
                <div className="stat-value">{analytics.completed_assessments}</div>
                <div className="stat-label">Completed Assessments</div>
              </div>
              <div className="stat-card pending">
                <div className="stat-value">{analytics.pending_assessments}</div>
                <div className="stat-label">Pending Assessments</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{analytics.average_score}%</div>
                <div className="stat-label">Average Score</div>
              </div>
            </div>

            <div className="charts-container">
              <div className="chart-card">
                <h3>Assessment Completion</h3>
                <div className="bar-chart">
                  <div className="bar-row">
                    <div className="bar-label">Completed</div>
                    <div className="bar-container">
                      <div 
                        className="bar completed" 
                        style={{ width: `${completedPercent}%` }}
                      />
                      <span className="bar-value">{completedCount}</span>
                    </div>
                  </div>
                  <div className="bar-row">
                    <div className="bar-label">Pending</div>
                    <div className="bar-container">
                      <div 
                        className="bar pending" 
                        style={{ width: `${pendingPercent}%` }}
                      />
                      <span className="bar-value">{pendingCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="chart-card">
                <h3>Assessment Distribution</h3>
                <div className="pie-chart-container">
                  <svg viewBox="0 0 100 100" className="pie-chart">
                    <circle 
                      cx="50" cy="50" r="40" 
                      fill="transparent" 
                      stroke="#22c55e" 
                      strokeWidth="20"
                      strokeDasharray={`${completedPercent * 2.51} 251`}
                      transform="rotate(-90 50 50)"
                    />
                    <circle 
                      cx="50" cy="50" r="40" 
                      fill="transparent" 
                      stroke="#f59e0b" 
                      strokeWidth="20"
                      strokeDasharray={`${pendingPercent * 2.51} 251`}
                      transform={`rotate(${completedPercent * 3.6 - 90} 50 50)`}
                    />
                  </svg>
                  <div className="pie-legend">
                    <div className="legend-item">
                      <span className="legend-color completed"></span>
                      Completed ({completedPercent.toFixed(1)}%)
                    </div>
                    <div className="legend-item">
                      <span className="legend-color pending"></span>
                      Pending ({pendingPercent.toFixed(1)}%)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showPostJobModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Post New Job</h2>
            <form onSubmit={handlePostJob}>
              <label>
                Job Title
                <input
                  type="text"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  placeholder="e.g., Senior Software Engineer"
                  required
                />
              </label>
              <label>
                Department
                <select
                  value={newJob.department}
                  onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Product">Product</option>
                  <option value="Design">Design</option>
                  <option value="Data">Data</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Sales">Sales</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Finance">Finance</option>
                  <option value="Operations">Operations</option>
                </select>
              </label>
              <label>
                Job Description
                <textarea
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  placeholder="Enter job description..."
                  rows={5}
                  required
                />
              </label>
              <label>
                Location
                <select
                  value={newJob.location}
                  onChange={(e) => setNewJob({ ...newJob, location: e.target.value })}
                  required
                >
                  <option value="Remote">Remote</option>
                  <option value="New York">New York</option>
                  <option value="Seattle">Seattle</option>
                  <option value="San Francisco">San Francisco</option>
                </select>
              </label>
              <label>
                Job Type
                <select
                  value={newJob.job_type}
                  onChange={(e) => setNewJob({ ...newJob, job_type: e.target.value })}
                  required
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </label>
              <label>
                Company Logo URL
                <input
                  type="text"
                  value={newJob.company_logo}
                  onChange={(e) => setNewJob({ ...newJob, company_logo: e.target.value })}
                  placeholder="https://example.com/logo.png"
                />
              </label>
              <label>
                Technology Stack (comma separated)
                <input
                  type="text"
                  value={newJob.tech_stack}
                  onChange={(e) => setNewJob({ ...newJob, tech_stack: e.target.value })}
                  placeholder="Python, React, AWS, Docker"
                />
              </label>
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowPostJobModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Post Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default RecruiterDashboard
