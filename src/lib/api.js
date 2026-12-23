const configuredBaseUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '';

// Local development falls back to the Node server's default port. In a
// production build a missing VITE_API_URL is a configuration error, so
// fail loudly instead of silently calling the visitor's own localhost
// or the static frontend origin.
const BASE_URL = (configuredBaseUrl || (import.meta.env.DEV ? 'http://localhost:8080' : ''))
  .replace(/\/$/, '');

export const apiFetch = async (endpoint, options = {}) => {
  if (!BASE_URL) {
    throw new Error('API is not configured: set VITE_API_URL for this deployment.');
  }
  const token = localStorage.getItem('fulcrum_jwt');
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMsg = `API request failed (Status: ${response.status})`;
      try {
        const errData = await response.json();
        errorMsg = errData.message || errData.error || errorMsg;
      } catch (e) {
        if (response.status === 401) {
          errorMsg = 'Unauthorized: Please check your email and password or sign in again.';
        } else if (response.status === 403) {
          errorMsg = 'Forbidden: You do not have permission to perform this action.';
        } else if (response.status === 404) {
          errorMsg = 'Requested resource was not found on the server.';
        } else if (response.status >= 500) {
          errorMsg = 'Internal server error. Please try again in a few moments.';
        }
      }
      throw new Error(errorMsg);
    }

    if (response.status === 204) {
      return null;
    }

    const payload = await response.json();
    if (payload && payload.success === true && Object.prototype.hasOwnProperty.call(payload, 'data')) {
      return payload.data;
    }
    return payload;
  } catch (error) {
    if (error.name === 'TypeError' || error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
      throw new Error("We're temporarily unable to connect to our server. Please ensure the backend service is running and try again.");
    }
    throw error;
  }
};
