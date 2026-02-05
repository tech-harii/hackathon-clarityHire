import React, { useEffect, useState } from 'react'
import { listDocumentsMock, uploadDocumentMock, getAllDocs, resetMockDocs, deleteDocumentMock } from '../api/mockDocumentsApi'
import type { DocRecord } from '../api/mockDocumentsApi'

const DocumentsPage: React.FC = () => {
  const [collections, setCollections] = useState<string[]>([])
  const [selected, setSelected] = useState<string>('documents')
  const [docs, setDocs] = useState<DocRecord[]>([])
  const [file, setFile] = useState<File | null>(null)
  const [allDocs, setAllDocs] = useState<DocRecord[]>([])
  const [previewDoc, setPreviewDoc] = useState<DocRecord | null>(null)

  // load collections from localStorage
  const loadCollections = () => {
    try {
      const raw = localStorage.getItem('mock_documents_v1') || '[]'
      const arr = JSON.parse(raw) as DocRecord[]
      const names = Array.from(new Set(arr.map((d) => d.collection))).sort()
      // ensure default collection exists
      if (!names.includes('documents')) names.unshift('documents')
      setCollections(names)
    } catch {
      setCollections(['documents'])
    }
  }

  // Load all documents for analytics
  const loadAllDocs = async () => {
    const docs = await getAllDocs()
    setAllDocs(docs)
  }

  const loadDocs = async (collection: string) => {
    const res = await listDocumentsMock(collection)
    setDocs(res)
  }

  useEffect(() => {
    loadCollections()
    loadDocs(selected)
    // eslint-disable-next-line
  }, [])

  useEffect(() => {
    loadDocs(selected)
  }, [selected])

  // load all docs for dashboard / stats on mount
  useEffect(() => {
    loadAllDocs()
  }, [])

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) setFile(e.target.files[0])
  }

  const doUpload = async () => {
    if (!file) return
    try {
      await uploadDocumentMock(selected, file)
      // refresh list
      await loadDocs(selected)
      setFile(null)
      alert('Document uploaded (mock)')
    } catch {
      alert('Upload failed')
    }
  }

  const resetMock = async () => {
    await resetMockDocs()
    setDocs([])
    loadCollections()
    setAllDocs([])
  }

  const downloadDoc = async (d: DocRecord) => {
    if (!d.content) return
    // content is a data URL; fetch to get a blob, then download
    try {
      const resp = await fetch(d.content)
      const blob = await resp.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = d.filename ?? d.id
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      alert('Unable to download')
    }
  }

  const totalDocs = allDocs.length
  const totalCollections = new Set(allDocs.map((d) => d.collection)).size
  const lastTimestamp = allDocs.reduce((m, d) => Math.max(m, d.timestamp ?? 0), 0)
  const lastDate = lastTimestamp ? new Date(lastTimestamp).toLocaleString() : 'N/A'
  // analytics: per-collection counts
  const counts: Record<string, number> = allDocs.reduce((acc, d) => {
    acc[d.collection] = (acc[d.collection] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="page">
      <div className="page-header">
        <h1>Documents</h1>
        <button className="btn btn-warning" onClick={resetMock}>Reset Mock Data</button>
      </div>
      <div className="documents-dashboard card" style={{ marginBottom: 16, padding: 16 }}>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <div className="stat">
            <div className="stat-label">Total Documents</div>
            <div className="stat-value">{totalDocs}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Collections</div>
            <div className="stat-value">{totalCollections}</div>
          </div>
          <div className="stat">
            <div className="stat-label">Last Upload</div>
            <div className="stat-value">{lastDate}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
          {Object.entries(counts).map(([name, c]) => (
            <div key={name} className="stat" style={{ minWidth: 120 }}>
              <div className="stat-label">{name}</div>
              <div className="stat-value">{c}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="documents-grid">
        <section className="card panel">
          <h3>Collections</h3>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {collections.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="upload-inline" style={{ marginTop: 12 }}>
            <input type="file" onChange={onFileChange} accept=".doc,.docx,.pdf" />
            <button className="btn btn-primary" onClick={doUpload} style={{ marginLeft: 8 }}>
              Upload
            </button>
          </div>
        </section>
        <section className="card panel" style={{ minWidth: 320 }}>
          <h3>Documents in {selected}</h3>
          {docs.length === 0 ? (
            <p className="muted">No documents yet.</p>
          ) : (
            <ul className="docs-list">
              {docs.map((d) => (
                <li key={d.id} className="docs-item">
                  <span className="docs-filename">{d.filename ?? d.id}</span>
                    <span className="docs-actions">
                    <button className="btn btn-secondary" onClick={() => downloadDoc(d)}>Download</button>
              <button className="btn btn-danger" onClick={async () => {
                const ok = confirm('Delete this document?')
                if (!ok) return
                await deleteDocumentMock(d.id)
                await refreshDocs(selected)
                await loadAllDocs()
              }}>Delete</button>
                    <button className="btn btn-secondary" onClick={() => setPreviewDoc(d)}>Preview</button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {previewDoc && (
            <div className="document-preview" style={{ marginTop: 12 }}>
              <strong>Preview: {previewDoc.filename ?? previewDoc.id}</strong>
              {previewDoc.content ? (
                <iframe src={previewDoc.content} style={{ width: '100%', height: 280, border: 0 }} />
              ) : (
                <p className="muted">No inline preview available.</p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default DocumentsPage
