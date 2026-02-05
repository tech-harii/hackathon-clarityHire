import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Job, type JobCreate } from '../api/client'
import { uploadDocumentMock, listDocumentsMock } from '../api/mockDocumentsApi'

// Static sample job postings for demonstration purposes
type SampleJob = {
  id: string
  title: string
  company: string
  location: string
  logo: string
  description: string
  responsibilities: string[]
  techStack: string[]
  type: 'Full-time' | 'Contract' | 'Part-time' | 'Internship'
}

const sampleJobs: SampleJob[] = [
  {
    id: 'sjd-01',
    title: 'Senior Frontend Engineer',
    company: 'Nebula Systems',
    location: 'Remote • GMT-5',
    logo: '/frontend/assets/logos/nebula.png',
    description:
      'Lead modern web experiences with a focus on performance, accessibility, and design systems.',
    responsibilities: [
      'Architect and implement scalable frontend features',
      'Collaborate with design and product to define UI/UX',
      'Mentor junior engineers and review code quality',
      'Drive performance optimizations and accessibility improvements',
    ],
    techStack: ['React', 'TypeScript', 'Next.js', 'Vite', 'Tailwind CSS', 'GraphQL', 'Jest'],
    type: 'Full-time',
  },
  {
    id: 'sjd-02',
    title: 'Backend Engineer',
    company: 'Aster Labs',
    location: 'Hybrid • New York, NY',
    logo: '/frontend/assets/logos/aster.png',
    description:
      'Build robust APIs and services with a focus on reliability and security.',
    responsibilities: [
      'Design and develop RESTful and GraphQL APIs',
      'Ensure security, scalability, and observability',
      'Collaborate with frontend engineers and data teams',
      'Own deployment and CI/CD pipelines',
    ],
    techStack: ['Node.js', 'TypeScript', 'Express', 'PostgreSQL', 'Docker', 'Kubernetes', 'Redis'],
    type: 'Full-time',
  },
  {
    id: 'sjd-03',
    title: 'Product Designer',
    company: 'Lighthouse UX',
    location: 'Remote',
    logo: '/frontend/assets/logos/lighthouse.png',
    description:
      'Translate user research into delightful, accessible product experiences.',
    responsibilities: [
      'Create and iterate on design systems',
      'Collaborate with PMs and engineers to ship features',
      'Run usability studies and synthesize insights',
      'Deliver high-fidelity prototypes and specs',
    ],
    techStack: ['Figma', 'HTML/CSS', 'JavaScript', 'Prototyping'],
    type: 'Full-time',
  },
  {
    id: 'sjd-04',
    title: 'Data Engineer',
    company: 'Quantara',
    location: 'Remote • UTC-4',
    logo: '/frontend/assets/logos/quantara.png',
    description:
      'Design data pipelines and analytics workflows to unlock business insights.',
    responsibilities: [
      'Build and maintain data ingestion pipelines',
      'Optimize ETL jobs and data models',
      'Collaborate with data scientists and BI teams',
      'Ensure data quality and lineage',
    ],
    techStack: ['Python', 'Airflow', 'SQL', 'BigQuery', 'Snowflake', 'Docker', 'Spark'],
    type: 'Full-time',
  },
  {
    id: 'sjd-05',
    title: 'Backend Engineer (Go)',
    company: 'Nova Byte',
    location: 'Remote • Global',
    logo: '/frontend/assets/logos/novabyte.png',
    description:
      'Low-latency services with a focus on clean architecture and performance.',
    responsibilities: [
      'Implement high-throughput services in Go',
      'Design graceful APIs and service boundaries',
      'Instrument with metrics and tracing',
      'Help with deployment and reliability',
    ],
    techStack: ['Go', 'gRPC', 'PostgreSQL', 'Kafka', 'Prometheus', 'Docker', 'Kubernetes'],
    type: 'Full-time',
  },
  {
    id: 'sjd-06',
    title: 'Mobile Engineer',
    company: 'Skyline Apps',
    location: 'Hybrid • San Francisco, CA',
    logo: '/frontend/assets/logos/skyline.png',
    description:
      'Build crisp mobile experiences with a strong emphasis on performance and UX.',
    responsibilities: [
      'Develop native features for iOS/Android',
      'Participate in code reviews and architecture decisions',
      'Partner with design and product teams',
      'Optimize for battery life and performance',
    ],
    techStack: ['React Native', 'Swift', 'Kotlin', 'TypeScript', 'CI/CD'],
    type: 'Full-time',
  },
  {
    id: 'sjd-07',
    title: 'DevOps Engineer',
    company: 'PulseCloud',
    location: 'Remote',
    logo: '/frontend/assets/logos/pulsecloud.png',
    description:
      'Bridge development and operations with automated pipelines and reliability.',
    responsibilities: [
      'Implement and maintain CI/CD pipelines',
      'Manage cloud infrastructure and deployments',
      'Improve monitoring, alerting, and incident response',
      'Collaborate across teams for reliability initiatives',
    ],
    techStack: ['AWS', 'Terraform', 'Kubernetes', 'Docker', 'GitHub Actions', 'Prometheus'],
    type: 'Full-time',
  },
]

// Note: existing component-level logic remains, this is a static sample rail for UI
export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<JobCreate>({
    title: '',
    department: '',
    description: '',
    location: 'Remote',
    job_type: 'Full-time',
  })

  // UI state for document upload (frontend mock API)
  const [uploadCollection, setUploadCollection] = useState<string>('documents');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [docs, setDocs] = useState<Array<{ id: string; filename?: string; collection: string }>>([]);
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) setUploadFile(e.target.files[0]);
  };
  const refreshDocs = async (collection: string) => {
    const items = await listDocumentsMock(collection);
    setDocs(items.map((d) => ({ id: d.id, filename: d.filename, collection: d.collection })));
  };
  const uploadDocument = async () => {
    if (!uploadFile) return;
    try {
      await uploadDocumentMock(uploadCollection, uploadFile);
      alert('Document uploaded (mock)');
      setUploadFile(null);
      await refreshDocs(uploadCollection);
    } catch {
      alert('Upload failed');
    }
  };

  const load = () => {
    setLoading(true)
    api.jobs.list().then(setJobs).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // initial docs load for default collection
    refreshDocs(uploadCollection)
    // eslint-disable-next-line
  }, [])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    api.jobs.create(form).then(() => {
      setForm({ title: '', department: '', description: '', location: 'Remote', job_type: 'Full-time' })
      setShowForm(false)
      load()
    }).catch((e) => setError(e.message))
  }

  const remove = (id: number) => {
    if (!confirm('Delete this job?')) return
    api.jobs.delete(id).then(load).catch((e) => setError(e.message))
  }

  if (loading) return <div className="page">Loading jobs…</div>
  if (error) return <div className="page error">Error: {error}</div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Jobs</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add job'}
        </button>
        <button type="button" className="btn btn-warning" onClick={async () => {
          // Reset mock data for documents (frontend-only)
          try { await (await import('../api/mockDocumentsApi')).resetMockDocs() } catch {}
          // Also refresh UI state to reflect reset
          (document.querySelectorAll('.doc-refresh') as any[]).forEach((el)=>el.dispatchEvent(new Event('refresh')))
          // Clear in-page docs state if present
          // Best-effort: trigger a refresh by reloading page section state in component scope is not easily accessible here
          window.location.reload()
        }}>
          Reset Mock Data
        </button>
      </div>

      {showForm && (
        <form className="card form" onSubmit={submit}>
          <h3>New job</h3>
          <label>
            Title
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
            />
          </label>
          <label>
            Department
            <input
              value={form.department}
              onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
              rows={4}
            />
          </label>
          <label>
            Location
            <select
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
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
              value={form.job_type}
              onChange={(e) => setForm((f) => ({ ...f, job_type: e.target.value }))}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </label>
          <button type="submit" className="btn btn-primary">Create</button>
        </form>
      )}

      <div className="card form" style={{ marginTop: '16px' }}>
        <h3>Upload Document</h3>
        <label>
          Target Collection
          <input value={uploadCollection} onChange={(e)=>setUploadCollection(e.target.value)} />
        </label>
        <label>
          File
          <input type="file" accept=".doc,.docx,.pdf" onChange={onFileChange} />
        </label>
        <button type="button" className="btn btn-primary" onClick={uploadDocument}>
          Upload
        </button>
      </div>

      {docs.length > 0 && (
        <div className="card form" style={{ marginTop: '16px' }}>
          <h3>Documents in {uploadCollection}</h3>
          <ul>
            {docs.map((d) => (
              <li key={d.id}>{d.filename ?? d.id}</li>
            ))}
          </ul>
        </div>
      )}

      <ul className="list">
        {jobs.map((job) => (
          <li key={job.id} className="card list-item">
            <div className="list-item-main">
              <Link to={`/jobs/${job.id}`} className="title">{job.title}</Link>
              <span className="muted">{job.department}</span>
            </div>
            <div className="list-item-actions">
              <Link to={`/jobs/${job.id}`} className="btn btn-secondary">View</Link>
              <button type="button" className="btn btn-danger" onClick={() => remove(job.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {jobs.length === 0 && !showForm && (
        <p className="muted">No jobs yet. Add one above.</p>
      )}
    </div>
  )
}
