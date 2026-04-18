const BASE = 'http://localhost:3001/api';

const handleResponse = async (res) => {
  const body = await res.json();
  if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
  return body;
};

// ── Productos ────────────────────────────────────────────────
export const getProducts    = () => fetch(`${BASE}/products`).then(handleResponse);
export const getPriceHistory = (limit = 50) =>
  fetch(`${BASE}/products/history?limit=${limit}`).then(handleResponse);

// ── Ventas ───────────────────────────────────────────────────
export const createSale = (items, meta = {}) =>
  fetch(`${BASE}/sales`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, ...meta })
  }).then(handleResponse);

export const getRecentSales = (limit = 10) =>
  fetch(`${BASE}/sales?limit=${limit}`).then(handleResponse);

// ── Auth ─────────────────────────────────────────────────────
export const loginWithPin = (pin) =>
  fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin })
  }).then(handleResponse);

// ── Sesiones de caja ─────────────────────────────────────────
export const openSession   = (userId, cashierName) =>
  fetch(`${BASE}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, cashierName })
  }).then(handleResponse);

export const closeSession  = (sessionId) =>
  fetch(`${BASE}/sessions/${sessionId}/close`, { method: 'PUT' }).then(handleResponse);

export const getSessionSummary = (sessionId) =>
  fetch(`${BASE}/sessions/${sessionId}/summary`).then(handleResponse);

// ── Reportes ─────────────────────────────────────────────────
export const getSalesByHour  = (days = 7)  => fetch(`${BASE}/reports/by-hour?days=${days}`).then(handleResponse);
export const getTopProducts  = (days = 30) => fetch(`${BASE}/reports/top-products?days=${days}&limit=10`).then(handleResponse);
export const getDailyRevenue = (days = 14) => fetch(`${BASE}/reports/daily-revenue?days=${days}`).then(handleResponse);
export const getPriceChart   = (productId, limit = 100) =>
  fetch(`${BASE}/reports/price-chart/${productId}?limit=${limit}`).then(handleResponse);

// ── Admin ─────────────────────────────────────────────────────
export const getEngineStatus  = () => fetch(`${BASE}/admin/status`).then(handleResponse);
export const togglePause      = (paused) =>
  fetch(`${BASE}/admin/engine/pause`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paused })
  }).then(handleResponse);

export const resetPrices = () =>
  fetch(`${BASE}/admin/engine/reset`, { method: 'POST' }).then(handleResponse);

export const controlDemo = (action, intervalMs = 3000) =>
  fetch(`${BASE}/admin/demo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, intervalMs })
  }).then(handleResponse);

export const updateProductAdmin = (id, data) =>
  fetch(`${BASE}/admin/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse);

export const restockProduct = (id, quantity) =>
  fetch(`${BASE}/admin/products/${id}/restock`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity })
  }).then(handleResponse);
