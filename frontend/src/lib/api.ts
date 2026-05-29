const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  let token: string | null = null;
  if (typeof window !== 'undefined') {
    token = localStorage.getItem('vms_token');
  }

  const headers: HeadersInit = {
    ...(options.headers || {}),
  };

  // Don't set Content-Type for FormData (file uploads)
  if (!(options.body instanceof FormData)) {
    (headers as Record<string, string>)['Content-Type'] = (headers as Record<string, string>)['Content-Type'] || 'application/json';
  }

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
}

// Shorthand helpers
export const api = {
  get: (path: string) => apiFetch(path),
  post: (path: string, body: any) => apiFetch(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: (path: string, body: any) => apiFetch(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path: string) => apiFetch(path, { method: 'DELETE' }),
  upload: (path: string, formData: FormData) => apiFetch(path, { method: 'POST', body: formData }),
};
