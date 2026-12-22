const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1').replace(
  /\/$/,
  ''
);

let refreshPromise = null;

async function tryRefreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export class ApiClientError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    retryOnAuth = true,
    isFormData = false,
  } = options;

  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  const reqHeaders = { ...headers };
  if (!isFormData && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  const fetchOptions = {
    method,
    credentials: 'include',
    headers: reqHeaders,
  };

  if (body !== undefined) {
    fetchOptions.body = isFormData ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, fetchOptions);
  } catch (networkErr) {
    throw new ApiClientError(
      'Unable to reach the LibConnect server. Please check that the backend is running.',
      0
    );
  }

  if (
    response.status === 401 &&
    retryOnAuth &&
    !path.includes('/auth/login') &&
    !path.includes('/auth/register') &&
    !path.includes('/auth/refresh')
  ) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return apiRequest(path, { ...options, retryOnAuth: false });
    }
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  }

  if (!response.ok) {
    const msg =
      data?.message ||
      (response.status === 403
        ? 'You do not have permission for this action.'
        : `Request failed with status ${response.status}`);
    throw new ApiClientError(msg, response.status, data?.details || null);
  }

  return data;
}

export { API_BASE_URL };
