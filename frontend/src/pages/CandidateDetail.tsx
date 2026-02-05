import React from 'react'
import { Link, useParams } from 'react-router-dom'

type CandidateDetail = {
  id: string
  name: string
  email: string
  location: string
  education: string
  experience: string[]
  interviews: { date: string; note: string }[]
}

const mockCandidates: CandidateDetail[] = [
  {
    id: 'C-1001',
    name: 'Alice Chen',
    email: 'alice@example.com',
    location: 'Remote',
    education: 'B.S. Computer Science, XYZ University',
    experience: ['Senior Frontend Engineer at Nebula Systems (2020-2023)', 'Lead UI Engineer at Acme (2023-Current)'],
    interviews: [ { date:'2026-01-10', note:'Phone screen' }, { date:'2026-01-15', note:'Technical interview' } ],
  },
  {
    id: 'C-1002',
    name: 'Ben Nguyen',
    email: 'ben@example.com',
    location: 'New York, NY',
    education: 'M.S. Software Engineering, ABC College',
    experience: ['Data Engineer at Quantara (2021-2024)', 'Senior Data Engineer at DataLab (2024-Current)'],
    interviews: [ { date:'2026-01-12', note:'HR interview' } ],
  },
]

const CandidateDetail: React.FC = () => {
  const { id } = useParams<{id?: string}>()
  const c = mockCandidates.find(x => x.id === id) ?? mockCandidates[0]

  if (!c) return <div className="page">Candidate not found</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Candidate Detail</h1>
        <Link className="btn btn-secondary" to="/dashboard">Back to Dashboard</Link>
      </div>
      <div className="card panel" style={{ padding: 20, marginBottom: 16 }}>
        <h2>{c.name}</h2>
        <p>Email: {c.email} • Location: {c.location}</p>
        <p>Education: {c.education}</p>
      </div>
      <div className="card panel" style={{ padding: 20, marginBottom: 16 }}>
        <h3>Experience</h3>
        <ul>
          {c.experience.map((e,i) => <li key={i}>{e}</li>)}
        </ul>
      </div>
      <div className="card panel" style={{ padding: 20 }}>
        <h3>Interviews</h3>
        <table className="data-table" style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead><tr><th>Date</th><th>Note</th></tr></thead>
          <tbody>
            {c.interviews.map((iv, idx) => (
              <tr key={idx}><td>{iv.date}</td><td>{iv.note}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default CandidateDetail
