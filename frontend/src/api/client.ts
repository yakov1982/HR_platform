const API_BASE = "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      apiRequest<{ access_token: string }>("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ username: email, password }),
      }),
    register: (data: { email: string; full_name: string; password: string }) =>
      apiRequest("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    me: () => apiRequest<{ id: number; email: string; full_name: string; role: string }>("/auth/me"),
  },
  vacancies: {
    list: (activeOnly?: boolean) =>
      apiRequest<Vacancy[]>(`/vacancies${activeOnly !== undefined ? `?active_only=${activeOnly}` : ""}`),
    get: (id: number) => apiRequest<Vacancy>(`/vacancies/${id}`),
    create: (data: Partial<Vacancy>) =>
      apiRequest<Vacancy>("/vacancies", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Vacancy>) =>
      apiRequest<Vacancy>(`/vacancies/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => apiRequest(`/vacancies/${id}`, { method: "DELETE" }),
  },
  candidates: {
    list: (search?: string) =>
      apiRequest<Candidate[]>(`/candidates${search ? `?search=${encodeURIComponent(search)}` : ""}`),
    get: (id: number) => apiRequest<Candidate>(`/candidates/${id}`),
    create: (data: Partial<Candidate>) =>
      apiRequest<Candidate>("/candidates", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Candidate>) =>
      apiRequest<Candidate>(`/candidates/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => apiRequest(`/candidates/${id}`, { method: "DELETE" }),
  },
  applications: {
    list: (params?: { vacancy_id?: number; candidate_id?: number; stage?: string }) => {
      const q = new URLSearchParams();
      if (params?.vacancy_id) q.set("vacancy_id", String(params.vacancy_id));
      if (params?.candidate_id) q.set("candidate_id", String(params.candidate_id));
      if (params?.stage) q.set("stage", params.stage);
      return apiRequest<Application[]>(`/applications?${q}`);
    },
    get: (id: number) => apiRequest<ApplicationWithDetails>(`/applications/${id}`),
    create: (data: Partial<Application>) =>
      apiRequest<Application>("/applications", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: { stage?: string; notes?: string }) =>
      apiRequest<Application>(`/applications/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => apiRequest(`/applications/${id}`, { method: "DELETE" }),
  },
  dashboard: {
    stats: () => apiRequest<DashboardStats>("/dashboard/stats"),
  },
};

export interface Vacancy {
  id: number;
  title: string;
  description?: string;
  department?: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Candidate {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
  resume_url?: string;
  skills?: string;
  experience_years?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: number;
  vacancy_id: number;
  candidate_id: number;
  stage: string;
  cover_letter?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ApplicationWithDetails extends Application {
  vacancy: Vacancy;
  candidate: Candidate;
}

export interface DashboardStats {
  total_vacancies: number;
  active_vacancies: number;
  total_candidates: number;
  total_applications: number;
  applications_by_stage: Record<string, number>;
}
