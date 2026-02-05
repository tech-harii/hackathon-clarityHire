import React, { useEffect, useState } from 'react'

type SummaryResponse = { summary: string }

const AiSummary: React.FC = () => {
  // extract id from URL
  const id = (window.location.pathname.split('/').pop() || '') as string
  const [summary, setSummary] = useState<string>('Loading...')

  useEffect(() => {
    if (!id) return
    fetch(`/api/v1/dashboard/candidates/${id}/ai-summary`)
      .then(r => r.json())
      .then((data: SummaryResponse) => setSummary(data.summary))
      .catch(() => setSummary('No summary available'))
  }, [id])

  return (
    <div className="page">
      <div className="page-header">
        <h1>AI Summary</h1>
        <a href="/dashboard" className="btn btn-secondary">Back</a>
      </div>
      <div className="card panel" style={{ maxWidth: 800 }}>
        <p>{summary}</p>
      </div>
    </div>
  )
}

export default AiSummary
