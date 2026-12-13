const API_BASE_URL = 'http://127.0.0.1:5000/api/v1';

// Helper Manajemen Session & Token
export const getToken = () => localStorage.getItem('farm_access_token');
export const getCurrentUser = () => {
  const raw = localStorage.getItem('farm_user');
  return raw ? JSON.parse(raw) : null;
};

export const saveSession = (token, user) => {
  localStorage.setItem('farm_access_token', token);
  localStorage.setItem('farm_user', JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem('farm_access_token');
  localStorage.removeItem('farm_user');
};

// Helper Error Formatter (menampilkan detail validasi Marshmallow jika ada)
const formatApiError = (result, status) => {
  if (result?.errors && typeof result.errors === 'object') {
    const details = Object.entries(result.errors)
      .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
      .join(' | ');
    return `${result.message || 'Validasi gagal'} (${details})`;
  }
  return result?.message || `HTTP Error ${status}`;
};

export const authFetch = authorizedRequest;
// Wrapper Fetch Terautentikasi (Otomatis menyisipkan Bearer Token & cek 401)
const authorizedRequest = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Accept': 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const result = await response.json();

  if (response.status === 401) {
    clearSession();
    window.location.href = 'login.html?expired=1';
    throw new Error('Sesi berakhir atau tidak valid. Silakan login kembali.');
  }

  if (!response.ok) {
    throw new Error(formatApiError(result, response.status));
  }

  return result;
};

//AUTH ENDPOINTS
export const registerUser = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(formatApiError(result, response.status));
  return result;
};

export const loginUser = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(formatApiError(result, response.status));
  return result;
};

//GENERIC FARM CRUD ENDPOINTS
export const fetchResourceList = async (resource, page = 1, perPage = 5, search = '') => {
  const params = new URLSearchParams({ page, per_page: perPage, search: search.trim() });
  return await authorizedRequest(`/farm/${resource}?${params.toString()}`, { method: 'GET' });
};

export const createResourceItem = async (resource, payload) => {
  return await authorizedRequest(`/farm/${resource}`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
};

export const updateResourceItem = async (resource, id, payload) => {
  return await authorizedRequest(`/farm/${resource}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
};

export const deleteResourceItem = async (resource, id) => {
  return await authorizedRequest(`/farm/${resource}/${id}`, {
    method: 'DELETE'
  });
};