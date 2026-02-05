import React from 'react'
import { Link } from 'react-router-dom'
import './BrowseJobs.css'
import '../styles/findjobs.css'

type Job = {
  id: string
  title: string
  company: string
  location: string
  logo?: string
  description: string
  stack: string[]
  type: 'Full-time'|'Contract'|'Part-time'|'Internship'
}

const jobs: Job[] = [
  { id:'bj-1', title:'Senior Frontend Engineer', company:'Nebula Systems', location:'Remote', logo:'/frontend/assets/logos/nebula.png', description:'Lead frontend features and design systems', stack:['React','TypeScript','Next.js'], type:'Full-time' },
  { id:'bj-2', title:'Backend Engineer', company:'Aster Labs', location:'New York, NY', logo:'/frontend/assets/logos/aster.png', description:'Build scalable APIs', stack:['Node.js','TypeScript','Express'], type:'Full-time' },
  { id:'bj-3', title:'Data Engineer', company:'Quantara', location:'Remote', logo:'/frontend/assets/logos/quantara.png', description:'Data pipelines and warehousing', stack:['Python','Airflow','SQL'], type:'Contract' },
  { id:'bj-4', title:'Product Designer', company:'Lighthouse UX', location:'Remote', logo:'/frontend/assets/logos/lighthouse.png', description:'Design systems and interactions', stack:['Figma','HTML/CSS'], type:'Full-time' },
  { id:'bj-5', title:'Mobile Developer', company:'Skyline Apps', location:'Remote', logo:'/frontend/assets/logos/skyline.png', description:'Cross-platform mobile apps', stack:['React Native','TypeScript'], type:'Full-time' },
  { id:'bj-6', title:'DevOps Engineer', company:'PulseCloud', location:'Seattle, WA', logo:'/frontend/assets/logos/pulsecloud.png', description:'CI/CD and cloud infra', stack:['AWS','Docker','Kubernetes'], type:'Full-time' },
  { id:'bj-7', title:'QA Engineer', company:'Nebula Systems', location:'Remote', logo:'/frontend/assets/logos/nebula.png', description:'Automation and test strategy', stack:['Jest','Cypress'], type:'Contract' },
]

export default function BrowseJobs() {
  return (
    <div className="browsejobs-page page">
      <div className="page-header">
        <h1>Browse Jobs</h1>
        <Link to="/dashboard" className="btn btn-secondary">Dashboard</Link>
      </div>
      <section className="browse-grid card" style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:16 }}>
        <aside className="filters" aria-label="filters">
          <div className="card" style={{ padding:12, marginBottom:12 }}>
            <strong>Filters</strong>
            <div style={{ marginTop:8 }}>
              <label>Location
                <select style={{ width:'100%', marginTop:6 }}>
                  <option>All</option><option>Remote</option><option>New York</option><option>Seattle</option>
                </select>
              </label>
            </div>
            <div style={{ marginTop:8 }}>
              <label>Job Type
                <select style={{ width:'100%', marginTop:6 }}>
                  <option>All</option><option>Full-time</option><option>Contract</option><option>Part-time</option>
                </select>
              </label>
            </div>
          </div>
          <div className="card" style={{ padding:12 }}>
            <strong>Tech Stack</strong>
            <div className="tags" style={{ marginTop:8 }}>
              {['React','TypeScript','Python','Go','Kubernetes','AWS','GraphQL'].map(t => (
                <span key={t} className="tag" style={{ marginRight:6 }}>{t}</span>
              ))}
            </div>
          </div>
        </aside>
        <div className="job-grid" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:16 }}>
          {jobs.map(j => (
            <div key={j.id} className="job-card card" style={{ padding:12 }}>
              <div className="job-header" style={{ display:'flex', alignItems:'center', gap:10 }}>
                <img src={j.logo} alt="logo" style={{ width:40, height:40, objectFit:'contain' }} />
                <div>
                  <div style={{ fontWeight:700 }}>{j.title}</div>
                  <div className="muted small">{j.company} • {j.location}</div>
                </div>
              </div>
              <div className="tech" style={{ marginTop:8 }}>
                {j.stack.map(s => <span key={s} className="tag" style={{ marginRight:6 }}>{s}</span>)}
              </div>
              <p style={{ marginTop:8 }}>{j.description}</p>
              <button className="btn btn-primary" onClick={()=>alert('View '+j.title)}>View</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
