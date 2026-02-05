import React, { useState, useRef, useEffect } from 'react'
import './CandidateHome.css'
import { useNavigate } from 'react-router-dom'

const DEFAULT_PHOTO = 'https://i.pravatar.cc/150?img=0'

type Job = {
  id: number
  title: string
  department: string
  description: string
  created_at: string
  updated_at?: string
}

type JobApplication = {
  id: number
  job_id: number
  registration_numb: number
  status: string
  applied_at: string
  assessment_completed?: boolean
  technical_score?: number
  psychometric_score?: number
  overall_score?: number
  assessment_completed_at?: string
  job?: Job
}

const CandidateHome: React.FC = () => {
  const navigate = useNavigate()
  const [profilePhoto, setProfilePhoto] = useState<string>(DEFAULT_PHOTO)
  const [candidateName, setCandidateName] = useState('')
  const [registrationNumb, setRegistrationNumb] = useState<number>(0)
  const [uploading, setUploading] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showJobsModal, setShowJobsModal] = useState(false)
  const [resumeFilename, setResumeFilename] = useState<string>('')
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    email_id: '',
    gender: '',
  })
  const [jobs, setJobs] = useState<Job[]>([])
  const [appliedJobIds, setAppliedJobIds] = useState<number[]>([])
  const [myApplications, setMyApplications] = useState<JobApplication[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    const userData = localStorage.getItem('user_data')
    if (!userData) {
      navigate('/login')
      return
    }

    const user = JSON.parse(userData)
    const regNum = user.registration_numb
    
    if (!regNum) {
      navigate('/login')
      return
    }

    setRegistrationNumb(regNum)
    setCandidateName(user.first_name || '')
    
    setEditForm({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email_id: user.email_id || '',
      gender: user.gender || '',
    })

    if (user.profile_photo_id) {
      setProfilePhoto(`/api/v1/auth/user/${regNum}/photo`)
    }

    if (user.resume_id) {
      setResumeFilename('resume.pdf')
    }

    await fetchUserProfile(regNum)
    await fetchMyApplications(regNum)
    setLoading(false)
  }

  const fetchUserProfile = async (regNum: number) => {
    try {
      const res = await fetch(`/api/v1/auth/user/${regNum}`)
      if (res.ok) {
        const user = await res.json()
        setCandidateName(user.first_name || '')
        setEditForm({
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          email_id: user.email_id || '',
          gender: user.gender || '',
        })
        
        if (user.profile_photo_id) {
          setProfilePhoto(`/api/v1/auth/user/${regNum}/photo`)
        }

        if (user.resume_id) {
          setResumeFilename('resume.pdf')
        }

        localStorage.setItem('user_data', JSON.stringify(user))
      }
    } catch (err) {
      console.error('Failed to fetch user profile', err)
    }
  }

  const fetchMyApplications = async (regNum: number) => {
    try {
      const res = await fetch(`/api/v1/applications?registration_numb=${regNum}`)
      if (res.ok) {
        const data = await res.json()
        setMyApplications(data)
        setAppliedJobIds(data.map((app: JobApplication) => app.job_id))
      }
    } catch (err) {
      console.error('Failed to fetch applications', err)
    }
  }

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/v1/jobs')
      if (res.ok) {
        const data = await res.json()
        setJobs(data)
      }
    } catch (err) {
      console.error('Failed to fetch jobs', err)
    }
  }

  useEffect(() => {
    if (showJobsModal) {
      fetchJobs()
    }
  }, [showJobsModal])

  const handleApplyJob = async (jobId: number) => {
    if (!registrationNumb) {
      alert('Please login to apply for jobs')
      return
    }

    try {
      const res = await fetch(`/api/v1/applications?registration_numb=${registrationNumb}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId }),
      })

      if (res.ok) {
        alert('Applied successfully!')
        fetchMyApplications(registrationNumb)
      } else {
        const err = await res.json()
        alert(err.detail || 'Failed to apply')
      }
    } catch (err) {
      console.error(err)
      alert('Failed to apply')
    }
  }

  const handleWithdrawApplication = async (jobId: number) => {
    if (!registrationNumb) return

    try {
      const res = await fetch(`/api/v1/applications/${jobId}?registration_numb=${registrationNumb}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        alert('Application withdrawn')
        fetchMyApplications(registrationNumb)
      } else {
        alert('Failed to withdraw application')
      }
    } catch (err) {
      console.error(err)
      alert('Failed to withdraw application')
    }
  }

  const startAssessment = (applicationId: number) => {
    navigate(`/assessment/${applicationId}`)
  }

  const handleUploadResume = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !registrationNumb) return

    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(file.type) && !['.pdf', '.doc', '.docx'].includes(fileExt)) {
      alert('Only .pdf, .doc, and .docx files are allowed')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch(`/api/v1/auth/user/${registrationNumb}/resume`, {
        method: 'POST',
        body: formData,
      })

      if (res.ok) {
        const data = await res.json()
        setResumeFilename(data.filename || 'resume.pdf')
        alert('Resume uploaded successfully!')
      } else {
        const err = await res.json()
        alert(err.detail || 'Failed to upload resume')
      }
    } catch (err) {
      console.error(err)
      alert('Failed to upload resume')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDownloadResume = () => {
    if (!registrationNumb) return
    window.open(`/api/v1/auth/user/${registrationNumb}/resume`, '_blank')
  }

  const handleChangePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !registrationNumb) return

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch(`/api/v1/auth/user/${registrationNumb}/photo`, {
        method: 'POST',
        body: formData,
      })

      if (res.ok) {
        setProfilePhoto(`/api/v1/auth/user/${registrationNumb}/photo?t=${Date.now()}`)
        alert('Photo updated successfully!')
      } else {
        alert('Failed to upload photo')
      }
    } catch (err) {
      console.error(err)
      alert('Failed to upload photo')
    }
  }

  const handleEditProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!registrationNumb) return

    try {
      const res = await fetch(`/api/v1/auth/user/${registrationNumb}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })

      if (res.ok) {
        const updatedUser = await res.json()
        setCandidateName(updatedUser.first_name)
        
        const userData = JSON.parse(localStorage.getItem('user_data') || '{}')
        userData.first_name = updatedUser.first_name
        userData.last_name = updatedUser.last_name
        userData.email_id = updatedUser.email_id
        userData.gender = updatedUser.gender
        localStorage.setItem('user_data', JSON.stringify(userData))
        
        setShowEditModal(false)
        alert('Profile updated successfully!')
      } else {
        alert('Failed to update profile')
      }
    } catch (err) {
      console.error(err)
      alert('Failed to update profile')
    }
  }

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesDept = !departmentFilter || job.department === departmentFilter
    return matchesSearch && matchesDept
  })

  const departments = [...new Set(jobs.map(j => j.department))]

  if (loading) {
    return (
      <div className="page candidate-home">
        <div className="loading">Loading...</div>
      </div>
    )
  }

  return (
    <div className="page candidate-home">
      <div className="page-header">
        <h1>Candidate Home</h1>
        <div className="header-right">
          <button className="btn btn-primary" onClick={() => navigate('/find-jobs')} style={{ marginRight: 12 }}>
            Find Jobs
          </button>
          <img src={profilePhoto} alt="Profile" className="passport-photo" onClick={() => photoInputRef.current?.click()} style={{ cursor: 'pointer' }} title="Click to change photo" />
        </div>
      </div>
      <input
        type="file"
        ref={photoInputRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={handleChangePhoto}
      />
      <div className="card panel">
        <div className="profile-header">
          <img src={profilePhoto} alt="Profile" className="profile-photo-large" onClick={() => photoInputRef.current?.click()} style={{ cursor: 'pointer' }} title="Click to change photo" />
          <div className="profile-info">
            <h2>Welcome back, {candidateName}!</h2>
            <p>Your personalized dashboard shows your resume, applications, and interview stages.</p>
            <div className="profile-actions">
              <button className="btn btn-secondary" onClick={() => setShowEditModal(true)}>Edit Profile</button>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept=".pdf,.doc,.docx"
                onChange={handleUploadResume}
              />
              <button 
                className="btn btn-primary" 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? 'Uploading...' : 'Upload Resume'}
              </button>
              {resumeFilename && (
                <button 
                  className="btn btn-secondary" 
                  onClick={handleDownloadResume}
                  style={{ marginLeft: 8 }}
                >
                  Download Resume
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="card panel">
        <div className="panel-header">
          <h3>Your Applications</h3>
          <button className="btn btn-primary" onClick={() => navigate('/find-jobs')}>
            Find More Jobs
          </button>
        </div>
        {myApplications.length === 0 ? (
          <p className="muted">You haven't applied to any jobs yet. Click "Find More Jobs" to browse available positions.</p>
        ) : (
          <table className="data-table" aria-label="applications-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Department</th>
                <th>Status</th>
                <th>Applied Date</th>
                <th>Assessment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {myApplications.map((app) => (
                <tr key={app.id}>
                  <td>{app.job?.title || 'N/A'}</td>
                  <td>{app.job?.department || 'N/A'}</td>
                  <td>
                    {app.status === 'Under Review' ? (
                      <span className="badge badge-under-review">Under Review</span>
                    ) : (
                      <span className="badge badge-applied">{app.status}</span>
                    )}
                  </td>
                  <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                  <td>
                    {app.assessment_completed ? (
                      <div className="assessment-completed">
                        <span className="score-badge">
                          Score: {(app.overall_score || 0).toFixed(0)}%
                        </span>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          disabled={true}
                        >
                          Completed
                        </button>
                      </div>
                    ) : (
                      <button 
                        className="btn btn-primary btn-sm" 
                        onClick={() => startAssessment(app.id)}
                        disabled={app.status === 'Under Review'}
                      >
                        Start Assessment
                      </button>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleWithdrawApplication(app.job_id)}>Withdraw</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showJobsModal && (
        <div className="modal-overlay">
          <div className="modal jobs-modal">
            <div className="modal-header">
              <h2>Find Jobs</h2>
              <button className="btn btn-secondary" onClick={() => setShowJobsModal(false)}>Close</button>
            </div>
            <div className="search-filters">
              <input
                type="text"
                placeholder="Search jobs..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <select value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)}>
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div className="jobs-list">
              {filteredJobs.length === 0 ? (
                <p className="muted">No jobs found matching your criteria.</p>
              ) : (
                filteredJobs.map(job => (
                  <div key={job.id} className="job-card">
                    <div className="job-info">
                      <h3>{job.title}</h3>
                      <p className="job-dept">{job.department}</p>
                      <p className="job-desc">{job.description.substring(0, 150)}...</p>
                    </div>
                    <div className="job-actions">
                      {appliedJobIds.includes(job.id) ? (
                        <span className="badge badge-applied">Applied</span>
                      ) : (
                        <button className="btn btn-primary" onClick={() => handleApplyJob(job.id)}>Apply Now</button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Edit Profile</h2>
            <form onSubmit={handleEditProfile}>
              <label>
                First Name
                <input type="text" value={editForm.first_name} onChange={e => setEditForm({ ...editForm, first_name: e.target.value })} required />
              </label>
              <label>
                Last Name
                <input type="text" value={editForm.last_name} onChange={e => setEditForm({ ...editForm, last_name: e.target.value })} required />
              </label>
              <label>
                Email
                <input type="email" value={editForm.email_id} onChange={e => setEditForm({ ...editForm, email_id: e.target.value })} required />
              </label>
              <label>
                Gender
                <select value={editForm.gender} onChange={e => setEditForm({ ...editForm, gender: e.target.value })}>
                  <option value="">Select...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CandidateHome
