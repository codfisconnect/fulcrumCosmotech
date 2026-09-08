const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('fulcrum_jwt');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  if (!response.ok) {
    let errorMsg = 'API request failed';
    try {
      const errData = await response.json();
      errorMsg = errData.message || errorMsg;
    } catch (e) {
      // ignore
    }
    throw new Error(errorMsg);
  }
  
  if (response.status === 204) {
    return null;
  }
  
  return response.json();
};
