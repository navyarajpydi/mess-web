const LEDGER_API_URL = import.meta.env.VITE_LEDGER_API_URL || 'http://localhost:4002';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${LEDGER_API_URL}${path}`, {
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

export const ledgerApi = {
  getMyStatus: (date, token) =>
    request(`/api/meals/my-status?date=${encodeURIComponent(date)}`, { token }),
  skipMeal: (payload, token) =>
    request('/api/meals/skip', { method: 'POST', body: payload, token }),
  unskipMeal: (payload, token) =>
    request('/api/meals/unskip', { method: 'POST', body: payload, token }),
  claimExtra: (payload, token) =>
    request('/api/meals/claim-extra', { method: 'POST', body: payload, token }),
  getHeadcount: (date, token) =>
    request(`/api/headcount?date=${encodeURIComponent(date)}`, { token }),
  getMyCredits: (month, token) =>
    request(`/api/credits/me?month=${encodeURIComponent(month)}`, { token }),
  getWasteSaved: (month, token) =>
    request(`/api/stats/waste-saved?month=${encodeURIComponent(month)}`, { token }),
};
