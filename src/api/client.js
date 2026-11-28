import { API_BASE_URL, API_TIMEOUT } from './config';
import { clearAuthToken, getAuthToken } from './token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function request(path, options = {}) {
  const { method = 'GET', body, skipUnauthorized = false } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT);
  const token = getAuthToken();

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401 && !skipUnauthorized) {
        clearAuthToken();
        if (unauthorizedHandler) unauthorizedHandler();
      }
      const error = new Error(data.error || `HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }

    if (data?.error) {
      throw new Error(data.error);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}
