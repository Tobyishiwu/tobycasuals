const BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api';

function getToken() { return localStorage.getItem('access_token'); }

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
    if (res.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/';
      return;
    }
    if (res.status === 204) return {};
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || data.error || JSON.stringify(data));
    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch'))
      throw new Error('Cannot connect to server.');
    throw err;
  }
}

export const auth = {
  register: (data) => request('/auth/register/', { method: 'POST', body: JSON.stringify(data) }),
  login: async (credentials) => {
    const data = await request('/auth/login/', { method: 'POST', body: JSON.stringify(credentials) });
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    return data;
  },
  logout: () => { localStorage.removeItem('access_token'); localStorage.removeItem('refresh_token'); },
  me: () => request('/auth/me/'),
};

export const products = {
  list: (params = '') => request(`/products/${params ? `?${params}` : ''}`),
  get: (id) => request(`/products/${id}/`),
  featured: () => request('/products/featured/'),
  newArrivals: () => request('/products/new_arrivals/'),
  create: (data) => request('/products/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/products/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id) => request(`/products/${id}/`, { method: 'DELETE' }),
};

export const categories = {
  list: () => request('/categories/'),
  create: (data) => request('/categories/', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id) => request(`/categories/${id}/`, { method: 'DELETE' }),
};

export const orders = {
  list: () => request('/orders/'),
  create: (data) => request('/orders/', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id, status) => request(`/orders/${id}/update_status/`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export const stats = { get: () => request('/stats/') };
