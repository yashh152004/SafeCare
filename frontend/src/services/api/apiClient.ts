import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types';

/**
 * Shared Axios API client for SafeCare Space (Phase 1A + Phase 1B).
 *
 * Security Configuration:
 * - Uses HttpOnly JWT authentication cookies (withCredentials: true).
 * - Automatically attaches the Spring Security X-XSRF-TOKEN header from the XSRF-TOKEN cookie
 *   on state-changing requests to defend against CSRF.
 * - Detects 401 responses on protected requests and invokes the registered session-expiry handler.
 */
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

type SessionExpiredListener = () => void;
let sessionExpiredListener: SessionExpiredListener | null = null;

export function registerSessionExpiredHandler(listener: SessionExpiredListener | null): void {
  sessionExpiredListener = listener;
}

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/logout', '/auth/me'];
const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

let cachedCsrfToken: string | null = null;

function readCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) {
    return null;
  }
  const encodedName = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(encodedName)) {
      return decodeURIComponent(trimmed.substring(encodedName.length));
    }
  }
  return null;
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const method = (config.method ?? 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    const token = readCookie('XSRF-TOKEN') || cachedCsrfToken;
    if (token) {
      config.headers.set('X-XSRF-TOKEN', token);
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const headerToken = response.headers?.['x-xsrf-token'];
    if (typeof headerToken === 'string' && headerToken.trim()) {
      cachedCsrfToken = headerToken.trim();
    }
    return response;
  },
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const headerToken = error.response?.headers?.['x-xsrf-token'];
      if (typeof headerToken === 'string' && headerToken.trim()) {
        cachedCsrfToken = headerToken.trim();
      }
      if (error.response?.status === 401) {
        const requestUrl = error.config?.url ?? '';
        const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((path) => requestUrl.includes(path));
        if (!isPublicAuthCall && sessionExpiredListener) {
          sessionExpiredListener();
        }
      }
    }
    return Promise.reject(error);
  }
);

export function extractApiError(error: unknown): ApiErrorResponse {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    if (axiosError.response?.data && typeof axiosError.response.data.message === 'string') {
      return {
        status: axiosError.response.status,
        code: axiosError.response.data.code,
        message: axiosError.response.data.message,
        fieldErrors: axiosError.response.data.fieldErrors,
        timestamp: axiosError.response.data.timestamp,
      };
    }
    if (axiosError.code === 'ECONNABORTED' || !axiosError.response) {
      return {
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the SafeCare Space server. Please verify the backend is running.',
      };
    }
    return {
      status: axiosError.response.status,
      code: 'HTTP_ERROR',
      message: 'The request could not be completed. Please try again.',
    };
  }

  return {
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
  };
}

export function getApiBaseUrl(): string {
  return apiBaseUrl;
}
