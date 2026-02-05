import React, { useEffect, useMemo, useState } from 'react'
import './Dashboard.css'
import '../pages/RecruiterDashboard.css'
import { Link } from 'react-router-dom'

type Candidate = {
  id: string
  first_name?: string
  last_name?: string
  email?: string
  location?: string
  technical_score?: number
  psychomatic_score?: number
  resume_jd_score?: number
  ai_summary_url?: string
  final_recommendation?: string
  overall_score?: number
  tech_stack?: string[]
}

type TechStat = { tech: string; count: number }

const Dashboard: React.FC = () => {
  const [view, setView] = useState<'landing'|'table'|'graph'>('landing')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [total, setTotal] = useState(0)
  const [techStats, setTechStats] = useState<TechStat[]>([])
  const [query, setQuery] = useState('')
const [techFilter, setTechFilter] = useState<string>('All')

  // Landing content helpers
  const endDate = useMemo(() => new Date().toLocaleDateString(), [])
  const currentTime = useMemo(() => new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), [])

  useEffect(() => {
    // Fetch a mocked list of candidates if API available; otherwise, fall back to sample data
    fetch('/api/v1/dashboard/candidates?page=' + page + '&size=' + pageSize)
      .then(r => r.json())
      .then((d: { items: Candidate[]; total: number }) => {
        setCandidates(d.items ?? [])
        setTotal(d.total ?? 0)
      })
      .catch(() => {
        // default sample data when backend not available
        const sample: Candidate[] = [
          { id: 'C-1001', first_name: 'Alice', last_name: 'Chen', email: 'alice@example.com', location: 'Remote', technical_score: 0.92, psychomatic_score: 0.88, resume_jd_score: 88, ai_summary_url: '/dashboard/candidates/C-1001/ai-summary', final_recommendation: 'Hire', overall_score: 0.92, tech_stack: ['React','Python'] },
          { id: 'C-1002', first_name: 'Ben', last_name: 'Nguyen', email: 'ben@example.com', location: 'NYC', technical_score: 0.85, psychomatic_score: 0.82, resume_jd_score: 82, ai_summary_url: '/dashboard/candidates/C-1002/ai-summary', final_recommendation: 'On-Hold', overall_score: 0.84, tech_stack: ['Go','Kotlin'] },
        ]
        setCandidates(sample)
        setTotal(sample.length)
      })
  }, [page, pageSize])

  useEffect(() => {
    fetch('/api/v1/dashboard/tech-stats')
      .then(res => res.json())
      .then((data: TechStat[]) => setTechStats(data))
      .catch(() => setTechStats([]))
  }, [])

  // simple client-side filters on top of the data
  const filtered = candidates.filter((c) => {
    const q = query.toLowerCase()
    const base = [c.id, c.first_name, c.last_name, c.email, c.location].join(' ').toLowerCase()
    const matchesQuery = !q || base.includes(q)
    const stack = c.tech_stack ?? c['tech_stack'] ?? []
    const matchesTech = techFilter === 'All' || stack?.some((t)=> t.toLowerCase().includes(techFilter.toLowerCase()))
    return matchesQuery && matchesTech
  })

  const totalPages = Math.max(1, Math.ceil((filtered.length) / pageSize))

  const leftNav = (
    <aside className="dashboard-nav">
      <div className="dashboard-nav-item active">Overview</div>
      <Link className="dashboard-nav-item" to="/dashboard/candidates">Candidates</Link>
      <Link className="dashboard-nav-item" to="/dashboard/ai-summaries">AI Summaries</Link>
      <Link className="dashboard-nav-item" to="/documents">Documents</Link>
      <Link className="dashboard-nav-item" to="/assessments">Assessment</Link>
      <Link className="dashboard-nav-item" to="/dashboard/job-description">Job Description</Link>
      <Link className="dashboard-nav-item" to="/assessments">Assessment</Link>
      <Link className="dashboard-nav-item" to="/candidate/home">Candidate Home</Link>
    </aside>
  )

  return (
    <div className="dashboard-page">
      <div className="dashboard-layout">
        <div className="dashboard-left-wrap">{leftNav}</div>
        <div className="dashboard-right-wrap">
          <div className="dashboard-content">
            <header className="dashboard-header">
              <div className="logo-area">
                <span className="logo-circle">CH</span>
                <span className="logo-name">Clarity Hire</span>
              </div>
              <div className="dashboard-userbar">
                <span className="end-date">End date: {endDate}</span>
                <span className="time">{currentTime}</span>
                <span className="user">Welcome, HR</span>
              </div>
            </header>

            <section className="dashboard-main">
              <div className="dashboard-tabs">
                <button className={view==='landing'?'tab active':'tab'} onClick={()=>setView('landing')}>Landing</button>
                <button className={view==='table'?'tab active':'tab'} onClick={()=>setView('table')}>Table</button>
                <button className={view==='graph'?'tab active':'tab'} onClick={()=>setView('graph')}>Graph</button>
              </div>
              <div className="dashboard-content-area">
                {view==='landing' && (
                  <div className="card landing" style={{ padding:20 }}>
                    <h3>Welcome to the Clarity Hire Dashboard</h3>
                    <p>Overview of candidates and key metrics. Use left filters to refine results.</p>
                    <div className="stats-inline" style={{ display:'flex', gap:12, marginTop:8 }}>
                      <div className="stat"><div className="stat-label">Total Candidates</div><div className="stat-value">{candidates.length}</div></div>
                      <div className="stat"><div className="stat-label">Tech Stats</div><div className="stat-value">{techStats.length}</div></div>
                    </div>
                  </div>
                )}
                {view==='table' && (
                  <div className="card table-view">
                    <h3>Candidates</h3>
                    <div style={{ marginBottom: 8 }}>
                      <input placeholder="Search..." value={query} onChange={(e)=>setQuery(e.target.value)} />
                      <select value={techFilter} onChange={(e)=>setTechFilter(e.target.value)} style={{ marginLeft: 8 }}>
                        {['All','Java','Python','Data Analytics','AI'].map(o => (<option key={o} value={o}>{o}</option>))}
                      </select>
                    </div>
                    <div className="table-container">
                      <table className="data-table" aria-label="candidates-table">
                        <thead>
                          <tr>
                            <th>ID</th><th>First</th><th>Last</th><th>Email</th><th>Location</th><th>Tech</th><th>Psych</th><th>Resume-JD</th><th>AI Summary</th><th>Final</th><th>Overall</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map(c => (
                            <tr key={c.id}>
                              <td>{c.id}</td>
                              <td>{c.first_name ?? ''}</td>
                              <td>{c.last_name ?? ''}</td>
                              <td>{c.email ?? ''}</td>
                              <td>{c.location ?? ''}</td>
                              <td>{(c.technical_score ?? 0).toFixed(2)}</td>
                              <td>{(c.psychomatic_score ?? 0).toFixed(2)}</td>
                              <td>{c.resume_jd_score ?? ''}</td>
                              <td><a href={`/dashboard/candidates/${c.id}/ai-summary`} target="_blank" rel="noreferrer">AI Summary</a></td>
                              <td>{c.final_recommendation ?? ''}</td>
                              <td>{(c.overall_score ?? 0).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="pagination" style={{ marginTop: 8 }}>
                      <button onClick={()=>setPage((p)=>Math.max(1,p-1))} disabled={page<=1}>Prev</button>
                      <span>Page {page} of {totalPages}</span>
                      <button onClick={()=>setPage((p)=>Math.min(totalPages,p+1))} disabled={page>=totalPages}>Next</button>
                      <span className="page-size">Size:</span>
                      <select value={pageSize} onChange={(e)=>setPageSize(parseInt(e.target.value))}>
                        {[5,10,20].map(n=> <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                {view==='graph' && (
                  <div className="card graph-view">
                    <h3>Tech Stack Distribution</h3>
                    <svg width="100%" height={200} role="img" aria-label="tech-bar-chart">
                      {/* simple placeholder bars */}
                      {techStats.map((s,i)=> {
                        const max = Math.max(1, ...techStats.map(t=>t.count))
                        const w = 40
                        const h = Math.round((s.count / max) * 140)
                        const x = i * 60 + 40
                        const y = 150 - h
                        return (
                          <g key={s.tech} transform={`translate(${x},0)`}>
                            <rect x={0} y={y} width={w} height={h} fill="#4f46e5" />
                            <text x={20} y={180} textAnchor="middle" fontSize="12">{s.tech}</text>
                          </g>
                        )
                      })}
                      <line x1={0} y1={150} x2={800} y2={150} stroke="#ccc" />
                    </svg>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
