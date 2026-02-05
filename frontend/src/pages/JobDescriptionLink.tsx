import React from 'react'
import { Link } from 'react-router-dom'

// Lightweight link component to place a Jobs Description entry in left nav if needed
const JobDescriptionLink: React.FC = () => (
  <div className="dashboard-nav-item" style={{ cursor:'pointer' }}>
    <Link to="/dashboard/job-description" style={{ textDecoration:'none', color:'inherit' }}>Job Description</Link>
  </div>
)

export default JobDescriptionLink
