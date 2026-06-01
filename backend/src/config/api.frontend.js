// ═══════════════════════════════════════════════
//  HAMS — Frontend API Service
//  Place this file in: hams-react/src/services/api.js
//  Set REACT_APP_API_URL=http://localhost:5000/api in .env
// ═══════════════════════════════════════════════

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('hams_token');

// Base fetch wrapper
const request = async (endpoint, options = {}) => {
  const token = getToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...options,
  };
  const res = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'API error');
  return data;
};

// ─── AUTH ───
export const authAPI = {
  login:          (body)  => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  register:       (body)  => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getMe:          ()      => request('/auth/me'),
  updateProfile:  (body)  => request('/auth/profile',  { method: 'PUT',  body: JSON.stringify(body) }),
  changePassword: (body)  => request('/auth/password', { method: 'PUT',  body: JSON.stringify(body) }),
};

// ─── USERS ───
export const userAPI = {
  getCustomers: () => request('/users/customers'),
  getUser:      (id) => request(`/users/${id}`),
};

// ─── MECHANICS ───
export const mechanicAPI = {
  getAll:   ()       => request('/mechanics'),
  get:      (id)     => request(`/mechanics/${id}`),
  add:      (body)   => request('/mechanics',    { method: 'POST',   body: JSON.stringify(body) }),
  update:   (id, b)  => request(`/mechanics/${id}`, { method: 'PUT', body: JSON.stringify(b) }),
  remove:   (id)     => request(`/mechanics/${id}`, { method: 'DELETE' }),
};

// ─── VEHICLES ───
export const vehicleAPI = {
  getAll:   ()         => request('/vehicles'),
  get:      (id)       => request(`/vehicles/${id}`),
  add:      (body)     => request('/vehicles',     { method: 'POST',   body: JSON.stringify(body) }),
  update:   (id, body) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove:   (id)       => request(`/vehicles/${id}`, { method: 'DELETE' }),
};

// ─── SERVICES ───
export const serviceAPI = {
  getAll:   ()         => request('/services'),
  add:      (body)     => request('/services',      { method: 'POST',   body: JSON.stringify(body) }),
  update:   (id, body) => request(`/services/${id}`, { method: 'PUT',  body: JSON.stringify(body) }),
  toggle:   (id)       => request(`/services/${id}/toggle`, { method: 'PATCH' }),
  remove:   (id)       => request(`/services/${id}`, { method: 'DELETE' }),
};

// ─── TASKS ───
export const taskAPI = {
  getAll:            (status) => request(`/tasks${status ? '?status=' + status : ''}`),
  get:               (id)     => request(`/tasks/${id}`),
  create:            (body)   => request('/tasks',                    { method: 'POST',  body: JSON.stringify(body) }),
  updateStatus:      (id, b)  => request(`/tasks/${id}/status`,       { method: 'PATCH', body: JSON.stringify(b) }),
  confirmStage:      (id)     => request(`/tasks/${id}/confirm-stage`,{ method: 'PATCH' }),
  updateNotes:       (id, b)  => request(`/tasks/${id}/notes`,        { method: 'PATCH', body: JSON.stringify(b) }),
  addMaterialReq:    (id, b)  => request(`/tasks/${id}/material-request`, { method: 'POST', body: JSON.stringify(b) }),
  reviewMaterialReq: (id, rId, b) => request(`/tasks/${id}/material-request/${rId}`, { method: 'PATCH', body: JSON.stringify(b) }),
  approve:           (id)     => request(`/tasks/${id}/approve`,      { method: 'PATCH' }),
};

// ─── APPOINTMENTS ───
export const appointmentAPI = {
  getAll:   (status) => request(`/appointments${status ? '?status=' + status : ''}`),
  create:   (body)   => request('/appointments',      { method: 'POST',   body: JSON.stringify(body) }),
  update:   (id, b)  => request(`/appointments/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  remove:   (id)     => request(`/appointments/${id}`, { method: 'DELETE' }),
};

// ─── NOTIFICATIONS ───
export const notificationAPI = {
  getAll:       () => request('/notifications'),
  markAllRead:  () => request('/notifications/read-all', { method: 'PATCH' }),
  markRead:     (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  remove:       (id) => request(`/notifications/${id}`, { method: 'DELETE' }),
};

// ─── REPORTS ───
export const reportAPI = {
  overview:       () => request('/reports/overview'),
  customerReport: () => request('/reports/customer'),
};

// ─── TOKEN HELPERS ───
export const saveToken   = (token) => localStorage.setItem('hams_token', token);
export const removeToken = ()      => localStorage.removeItem('hams_token');
export const hasToken    = ()      => !!localStorage.getItem('hams_token');
