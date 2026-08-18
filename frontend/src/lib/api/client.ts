// Typed API client for the ASP.NET Core backend.
// Auth token is sent via httpOnly cookie (credentials: 'include'); on 401 the caller refreshes.

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'https://localhost:7080';

export interface ApiProblem {
  status: number;
  title: string;
  errorCode?: string;
  errors?: Record<string, string[]>;
  correlationId?: string;
}

export class ApiError extends Error {
  constructor(public problem: ApiProblem) {
    super(problem.title);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit & { locale?: string }): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      // Lets the backend localize anything that must be server-rendered.
      'Accept-Language': init?.locale ?? 'fa-AF',
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const problem = (await res.json().catch(() => ({}))) as Partial<ApiProblem>;
    throw new ApiError({ ...problem, status: res.status, title: problem.title ?? 'Request failed' });
  }

  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const api = {
  get: <T>(path: string, locale?: string) => request<T>(path, { method: 'GET', locale }),
  post: <T>(path: string, body: unknown, locale?: string) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body), locale }),
  put: <T>(path: string, body: unknown, locale?: string) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body), locale }),
  del: <T>(path: string, locale?: string) => request<T>(path, { method: 'DELETE', locale }),
};

// Example typed endpoints:
export interface PatientListItem {
  id: number;
  mrn: string;
  fullName: string;
  gender: number;
  age?: number;
  phonePrimary?: string;
  lastVisitUtc?: string;
}
export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export const patientsApi = {
  search: (term: string, page = 1, pageSize = 20, locale?: string) =>
    api.get<PagedResult<PatientListItem>>(
      `/api/patients?term=${encodeURIComponent(term)}&page=${page}&pageSize=${pageSize}`,
      locale
    ),
};
