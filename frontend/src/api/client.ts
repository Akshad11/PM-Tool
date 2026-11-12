export function getApiBaseUrl(): string {
  // In the browser, route through same-origin '/api/v1' via Next.js rewrites.
  // This eliminates CORS preflight issues and removes any dependency on an external
  // Apache or Nginx reverse proxy layer for the backend API.
  if (typeof window !== 'undefined') {
    const envUrl = process.env.NEXT_PUBLIC_API_URL;
      const isLocalhost =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

      // Guard: Never use a localhost API URL if the browser is running on a remote VPS / domain
      if (
        envUrl &&
        !envUrl.startsWith('/') &&
        !envUrl.includes('pmtool-api.payvit.in') &&
        (!envUrl.includes('localhost') && !envUrl.includes('127.0.0.1') || isLocalhost)
      ) {
        return envUrl;
      }
      return '/api/v1';
    }

    // Server-side (SSR / container internal communication)
    const backendInternal =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.INTERNAL_API_URL ||
      (process.env.NODE_ENV === 'production' ? 'http://backend:5000' : 'http://127.0.0.1:5000');

    return `${backendInternal}/api/v1`;
  }

  export const API_BASE_URL = getApiBaseUrl();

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
  let refreshToken: string | null = typeof window !== 'undefined' ? localStorage.getItem('pm_refresh_token') : null;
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

  export const setRefreshToken = (token: string | null) => {
    refreshToken = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('pm_refresh_token', token);
      } else {
        localStorage.removeItem('pm_refresh_token');
      }
    }
  };

  export const getRefreshToken = () => refreshToken;

  export const clearAuthTokens = () => {
    setAuthToken(null);
    setRefreshToken(null);
  };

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

  /**
   * Checks if a JWT token is expired (or will expire within bufferSeconds).
   */
  export function isJwtExpired(token: string | null, bufferSeconds: number = 30): boolean {
    if (!token) return true;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return true;
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const payload = JSON.parse(jsonPayload);
      if (!payload.exp) return false;
      const nowSeconds = Math.floor(Date.now() / 1000);
      return nowSeconds >= payload.exp - bufferSeconds;
    } catch (_) {
      return true;
    }
  }

  type AuthExpiredListener = () => void;
  let authExpiredListeners: AuthExpiredListener[] = [];

  export const onAuthExpired = (listener: AuthExpiredListener) => {
    authExpiredListeners.push(listener);
    return () => {
      authExpiredListeners = authExpiredListeners.filter((l) => l !== listener);
    };
  };

  function notifyAuthExpired() {
    clearAuthTokens();
    authExpiredListeners.forEach((fn) => {
      try {
        fn();
      } catch (e) {
        console.error('Error in auth expired listener:', e);
      }
    });
  }

  // Single in-flight refresh promise to prevent concurrent refresh requests from colliding
  let refreshPromise: Promise<string | null> | null = null;

  export async function refreshTokens(): Promise<string | null> {
    const currentRefreshToken = getRefreshToken();
    if (!currentRefreshToken || isJwtExpired(currentRefreshToken, 0)) {
      notifyAuthExpired();
      return null;
    }

    if (refreshPromise) {
      return refreshPromise;
    }

    refreshPromise = (async () => {
      try {
        const response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentRefreshToken}`,
            ...(activeTenantId ? { 'X-Tenant-Id': activeTenantId } : {}),
          },
        });

        if (!response.ok) {
          // Refresh token rejected by server (expired, invalid session, revoked)
          notifyAuthExpired();
          return null;
        }

        const data = await response.json();
        if (data?.accessToken) {
          setAuthToken(data.accessToken);
          if (data.refreshToken) {
            setRefreshToken(data.refreshToken);
          }
          return data.accessToken;
        }

        notifyAuthExpired();
        return null;
      } catch (error) {
        console.error('Auto token refresh failed:', error);
        return null;
      } finally {
        refreshPromise = null;
      }
    })();

    return refreshPromise;
  }

  export async function apiRequest<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const isAuthRoute =
      endpoint.includes('/auth/login') ||
      endpoint.includes('/auth/refresh') ||
      endpoint.includes('/auth/workspaces');

    // Proactive check: if access token is expired (or missing) but valid refresh token exists, refresh first
    if (!isAuthRoute && refreshToken && isJwtExpired(authToken, 30)) {
      await refreshTokens();
    }

    const buildHeaders = () => {
      const headers: Record<string, string> = {
        ...(options.headers as Record<string, string>),
      };

      if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }

      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      if (activeTenantId && !isAuthRoute) {
        headers['X-Tenant-Id'] = activeTenantId;
      }

      return headers;
    };

    const baseUrl = getApiBaseUrl();
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    let response = await fetch(url, {
      ...options,
      headers: buildHeaders(),
    });

    // Reactive 401 check: attempt refresh and retry request once
    if (response.status === 401 && !isAuthRoute) {
      const currentRefreshToken = getRefreshToken();
      if (currentRefreshToken && !isJwtExpired(currentRefreshToken, 0)) {
        const newAccessToken = await refreshTokens();
        if (newAccessToken) {
          const retryHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string>),
            'Authorization': `Bearer ${newAccessToken}`,
          };
          if (activeTenantId) {
            retryHeaders['X-Tenant-Id'] = activeTenantId;
          }

          response = await fetch(url, {
            ...options,
            headers: retryHeaders,
          });
        }
      } else {
        notifyAuthExpired();
      }
    }

    if (!response.ok) {
      if (response.status === 401 && !isAuthRoute) {
        notifyAuthExpired();
      }
      let errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
      let errData: any = null;
      try {
        errData = await response.json();
        if (errData?.message) {
          errorMsg = Array.isArray(errData.message) ? errData.message.join(', ') : errData.message;
        }
      } catch (_) { }
      throw new ApiError(errorMsg, response.status, errData);
    }

    if (response.status === 204 || response.status === 205) {
      return {} as T;
    }

    return response.json();
  }

  export const api = {
    get: <T = any>(endpoint: string) => apiRequest<T>(endpoint, { method: 'GET' }),
    post: <T = any>(endpoint: string, body?: any) => apiRequest<T>(endpoint, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
    postFormData: <T = any>(endpoint: string, formData: FormData) => apiRequest<T>(endpoint, { method: 'POST', body: formData }),
    patch: <T = any>(endpoint: string, body?: any) => apiRequest<T>(endpoint, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
    put: <T = any>(endpoint: string, body?: any) => apiRequest<T>(endpoint, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
    delete: <T = any>(endpoint: string) => apiRequest<T>(endpoint, { method: 'DELETE' }),
  };
