const API_BASE = '/api/v1'

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || String(res.status))
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  health: () => fetch('/health').then((r) => r.json()).then((d: { status?: string }) => d?.status ?? null).catch(() => null),

  jobs: {
    list: () => request<Job[]>(`/jobs`),
    get: (id: number) => request<Job>(`/jobs/${id}`),
    create: (data: JobCreate) =>
      request<Job>(`/jobs`, { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/jobs/${id}`, { method: 'DELETE' }),
  },

  applicants: {
    list: (jobId?: number) =>
      request<Applicant[]>(jobId ? `/applicants?job_id=${jobId}` : '/applicants'),
    get: (id: number) => request<Applicant>(`/applicants/${id}`),
    create: (data: ApplicantCreate) =>
      request<Applicant>(`/applicants`, { method: 'POST', body: JSON.stringify(data) }),
  },

  auth: {
    login: (data: { userName: string; password: string }) =>
      request<LoginResponse>(`/auth/login`, { method: 'POST', body: JSON.stringify(data) }),
    register: (data: RegisterRequest) =>
      request<UserDetailResponse>(`/auth/register`, { method: 'POST', body: JSON.stringify(data) }),
  },

  assessments: {
    start: (data: { registration_id: string; first_name: string; last_name: string }) =>
      request<{ questions: { id: string; category: string; prompt: string }[] }>(`/assessments/start`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    submit: (payload: any) => request<{ technical_score: number; psychometric_score: number; overall_score: number }>(`/assessments/submit`, {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },
}

export interface LoginResponse {
  registration_numb: number
  userName: string
  first_name: string
  last_name: string
  privilege: string
  gender: string | null
  profile_photo_id: string | null
}

export interface RegisterRequest {
  first_name: string
  last_name: string
  email_id: string
  password: string
  country: string
}

export interface UserDetailResponse {
  registration_numb: number
  userName: string
  first_name: string
  last_name: string
  email_id?: string
  country?: string
}

export interface Job {
  id: number
  title: string
  department: string
  description: string
  location: string
  job_type: string
  company_logo: string
  tech_stack: string
  created_at: string
  updated_at: string
}

export interface JobCreate {
  title: string
  department: string
  description: string
  location: string
  job_type: string
  company_logo?: string
  tech_stack?: string
}

export interface Applicant {
  id: number
  job_id: number
  name: string
  email: string
  resume_summary: string | null
  created_at: string
}

export interface ApplicantCreate {
  job_id: number
  name: string
  email: string
  resume_summary?: string
}
