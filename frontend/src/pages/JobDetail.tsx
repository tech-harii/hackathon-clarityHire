import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api, type Job, type ApplicantCreate } from '../api/client'

export default function JobDetail() {
  const { id } = useParams<{ id: string }>()
  const [job, setJob] = useState<Job | null>(null)
  const [applicants, setApplicants] = useState<Awaited<ReturnType<typeof api.applicants.list>>>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<ApplicantCreate>({
    job_id: Number(id),
    name: '',
    email: '',
    resume_summary: '',
  })

  useEffect(() => {
    setForm((f) => ({ ...f, job_id: Number(id) }))
  }, [id])

  const load = () => {
    if (!id) return
    setLoading(true)
    Promise.all([
      api.jobs.get(Number(id)),
      api.applicants.list(Number(id)),
    ])
      .then(([j, a]) => {
        setJob(j)
        setApplicants(a)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => load(), [id])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    api.applicants.create(form).then(() => {
      setForm((f) => ({ ...f, name: '', email: '', resume_summary: '' }))
      setShowForm(false)
      load()
    }).catch((e) => setError(e.message))
  }

  if (loading) return <div className="page">Loading…</div>
  if (error || !job) return <div className="page error">Error: {error ?? 'Job not found'}</div>

  return (
    <div className="page">
      <p className="muted"><Link to="/jobs">← Jobs</Link></p>
      <div className="card">
        <h1>{job.title}</h1>
        <p className="muted">{job.department}</p>
        <p className="description">{job.description}</p>
      </div>

      <div className="page-header">
        <h2>Applicants</h2>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add applicant'}
        </button>
      </div>

      {showForm && (
        <form className="card form" onSubmit={submit}>
          <h3>Apply</h3>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              required
            />
          </label>
          <label>
            Resume summary
            <textarea
              value={form.resume_summary ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, resume_summary: e.target.value }))}
              rows={3}
            />
          </label>
          <button type="submit" className="btn btn-primary">Submit</button>
        </form>
      )}

      <ul className="list">
        {applicants.map((a) => (
          <li key={a.id} className="card list-item">
            <div>
              <strong>{a.name}</strong> — {a.email}
              {a.resume_summary && <p className="muted small">{a.resume_summary}</p>}
            </div>
          </li>
        ))}
      </ul>
      {applicants.length === 0 && !showForm && (
        <p className="muted">No applicants yet.</p>
      )}
    </div>
  )
}
