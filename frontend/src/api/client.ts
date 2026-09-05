const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

let authToken: string | null = typeof window !== 'undefined' ? localStorage.getItem('pm_auth_token') : null;
let activeTenantId: string | null = typeof window !== 'undefined' ? localStorage.getItem('pm_tenant_id') : null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('pm_auth_token', token);
    } else {
      localStorage.removeItem('pm_auth_token');
    }
  }
};

export const getAuthToken = () => authToken;

export const setHeaderTenantId = (tenantId: string | null) => {
  activeTenantId = tenantId;
  if (typeof window !== 'undefined') {
    if (tenantId) {
      localStorage.setItem('pm_tenant_id', tenantId);
    } else {
      localStorage.removeItem('pm_tenant_id');
    }
  }
};

export async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  if (activeTenantId) {
    headers['X-Tenant-Id'] = activeTenantId;
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      setAuthToken(null);
    }
    let errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
    let errData: any = null;
    try {
      errData = await response.json();
      if (errData?.message) {
        errorMsg = Array.isArray(errData.message) ? errData.message.join(', ') : errData.message;
      }
    } catch (_) {}
    throw new ApiError(errorMsg, response.status, errData);
  }

  if (response.status === 24 || response.status === 205 || response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const api = {
  get: <T = any>(endpoint: string) => apiRequest<T>(endpoint, { method: 'GET' }),
  post: <T = any>(endpoint: string, body?: any) => apiRequest<T>(endpoint, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: <T = any>(endpoint: string, body?: any) => apiRequest<T>(endpoint, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  put: <T = any>(endpoint: string, body?: any) => apiRequest<T>(endpoint, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: <T = any>(endpoint: string) => apiRequest<T>(endpoint, { method: 'DELETE' }),
};
