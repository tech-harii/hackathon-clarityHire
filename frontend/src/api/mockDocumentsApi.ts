// Client-side mock endpoints to simulate document upload/listing without a real backend.
// This is for frontend-only development and demos.

export type DocRecord = {
  id: string
  collection: string
  filename?: string
  // store base64 string for simplicity in the mock
  content?: string
  timestamp?: number
}

const STORAGE_KEY = 'mock_documents_v1'

function loadDocs(): DocRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as DocRecord[]) : []
  } catch {
    return []
  }
}

function saveDocs(docs: DocRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(docs))
}

function newId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export async function getAllDocs(): Promise<DocRecord[]> {
  return loadDocs()
}

export async function resetMockDocs(): Promise<void> {
  localStorage.removeItem(STORAGE_KEY)
}

export async function deleteDocumentMock(id: string): Promise<void> {
  const docs = loadDocs()
  const idx = docs.findIndex((d) => d.id === id)
  if (idx >= 0) {
    docs.splice(idx, 1)
    saveDocs(docs)
  }
}

export async function uploadDocumentMock(collection: string, file: File): Promise<{ id: string; filename: string; collection: string }> {
  const toBase64 = (f: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(f)
  })
  const content = await toBase64(file)
  const docs = loadDocs()
  const id = newId()
  docs.push({ id, collection, filename: file.name, content, timestamp: Date.now() })
  saveDocs(docs)
  return { id, filename: file.name, collection }
}

export async function listDocumentsMock(collection: string, limit: number = 100): Promise<DocRecord[]> {
  const docs = loadDocs()
  const filtered = docs.filter((d) => d.collection === collection)
  return filtered.slice(0, limit)
}

export async function getDocumentMock(id: string): Promise<DocRecord | null> {
  const docs = loadDocs()
  const found = docs.find((d) => d.id === id) || null
  return found
}
