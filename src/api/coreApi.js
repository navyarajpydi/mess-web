const CORE_API_URL = import.meta.env.VITE_CORE_API_URL || 'http://localhost:4001';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${CORE_API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const coreApi = {
  signup: (payload) => request('/api/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/api/auth/me', { token }),
  createHostel: (payload, token) =>
    request('/api/hostels', { method: 'POST', body: payload, token }),
  joinHostel: (joinCode, token) =>
    request('/api/hostels/join', { method: 'POST', body: { joinCode }, token }),
  getHostelSummary: (hostelId, token) =>
    request(`/api/hostels/${hostelId}/summary`, { token }),
  getMenus: (date, token) =>
    request(`/api/menus?date=${encodeURIComponent(date)}`, { token }),
  saveMenu: (payload, token) =>
    request('/api/menus', { method: 'POST', body: payload, token }),
};
