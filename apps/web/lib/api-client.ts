const BASE = typeof window !== 'undefined' ? '' : (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000')

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public errors?: Record<string, string[]>
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function fetcher<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const { params, ...init } = opts

  let url = `${BASE}${path}`
  if (params) {
    const q = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') q.set(k, String(v))
    })
    const qs = q.toString()
    if (qs) url += `?${qs}`
  }

  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })

  const json = await res.json().catch(() => ({ message: 'Invalid response' }))

  if (!res.ok) {
    throw new ApiError(res.status, json.message ?? 'Request failed', json.code, json.errors)
  }

  return json as T
}

export const api = {
  get:    <T>(path: string, params?: FetchOptions['params']) =>
    fetcher<T>(path, { method: 'GET', params }),

  post:   <T>(path: string, body: unknown) =>
    fetcher<T>(path, { method: 'POST',  body: JSON.stringify(body) }),

  put:    <T>(path: string, body: unknown) =>
    fetcher<T>(path, { method: 'PUT',   body: JSON.stringify(body) }),

  patch:  <T>(path: string, body: unknown) =>
    fetcher<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T>(path: string, body?: unknown) =>
    fetcher<T>(path, { method: 'DELETE', ...(body ? { body: JSON.stringify(body) } : {}) }),
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PaginatedResponse<T> {
  success: boolean
  message: string
  data: T[]
  pagination: {
    total: number
    page: number
    limit: number
    totalPages: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}
