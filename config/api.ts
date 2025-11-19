import { ENV } from './environment';

export const createApiUrl = (endpoint: string): string => {
  const baseUrl = ENV.apiUrl.endsWith('/') ? ENV.apiUrl.slice(0, -1) : ENV.apiUrl;
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${baseUrl}${cleanEndpoint}`;
};

export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

export const API_CONFIG = {
  baseUrl: ENV.apiUrl,
  timeout: ENV.timeout,
  defaultHeaders: DEFAULT_HEADERS,
};