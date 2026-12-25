import axios from 'axios';

/**
 * Shared Axios API client for SafeCare Space.
 *
 * Phase 1 Foundation Note:
 * - Base URL is configurable via VITE_API_BASE_URL in frontend/.env.
 * - Do NOT hardcode backend URLs or create fake successful responses here.
 * - All module services (Phases 1–6) should import and use this shared instance.
 */
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    // TODO(Phase 1): Attach JWT Authorization header (`Bearer <token>`) from the
    // authenticated session store once real authentication is implemented.
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // TODO(Phase 1): Handle 401 Unauthorized (session expiry / redirect to /login)
    // and 403 Forbidden (backend permission denial) consistently across modules.
    return Promise.reject(error);
  }
);

export function getApiBaseUrl(): string {
  return apiBaseUrl;
}
