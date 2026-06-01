// ═══════════════════════════════════════════════════
//  HAMS — Frontend API Service
//  Connects React frontend to Express/MongoDB backend
// ═══════════════════════════════════════════════════

const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ─── Token helpers ───
export const saveToken   = (t) => localStorage.setItem('hams_token', t);
export const getToken    = ()  => localStorage.getItem('hams_token');
export const removeToken = ()  => localStorage.removeItem('hams_token');

// ─── Base request wrapper ───
const req = async (endpoint, options = {}) => {
  const token = getToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  };
  const res  = await fetch(`${BASE}${endpoint}`, config);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
};

const body = (data) => JSON.stringify(data);

// ─── Auth ───
export const authAPI = {
  login:          (d) => req('/auth/login',    { method: 'POST',  body: body(d) }),
  register:       (d) => req('/auth/register', { method: 'POST',  body: body(d) }),
  getMe:          ()  => req('/auth/me'),
  updateProfile:  (d) => req('/auth/profile',  { method: 'PUT',   body: body(d) }),
  changePassword: (d) => req('/auth/password', { method: 'PUT',   body: body(d) }),
};

// ─── Users ───
export const userAPI = {
  getCustomers: ()   => req('/users/customers'),
  getUser:      (id) => req(`/users/${id}`),
};

// ─── Mechanics ───
export const mechanicAPI = {
  getAll:  ()        => req('/mechanics'),
  get:     (id)      => req(`/mechanics/${id}`),
  add:     (d)       => req('/mechanics',       { method: 'POST',   body: body(d) }),
  update:  (id, d)   => req(`/mechanics/${id}`, { method: 'PUT',    body: body(d) }),
  remove:  (id)      => req(`/mechanics/${id}`, { method: 'DELETE' }),
};

// ─── Vehicles ───
export const vehicleAPI = {
  getAll:  ()        => req('/vehicles'),
  get:     (id)      => req(`/vehicles/${id}`),
  add:     (d)       => req('/vehicles',        { method: 'POST',   body: body(d) }),
  update:  (id, d)   => req(`/vehicles/${id}`,  { method: 'PUT',    body: body(d) }),
  remove:  (id)      => req(`/vehicles/${id}`,  { method: 'DELETE' }),
};

// ─── Services ───
export const serviceAPI = {
  getAll:  ()        => req('/services'),
  add:     (d)       => req('/services',                  { method: 'POST',   body: body(d) }),
  update:  (id, d)   => req(`/services/${id}`,            { method: 'PUT',    body: body(d) }),
  toggle:  (id)      => req(`/services/${id}/toggle`,     { method: 'PATCH' }),
  remove:  (id)      => req(`/services/${id}`,            { method: 'DELETE' }),
};

// ─── Tasks ───
export const taskAPI = {
  getAll:            (status) => req(`/tasks${status ? '?status=' + status : ''}`),
  get:               (id)     => req(`/tasks/${id}`),
  create:            (d)      => req('/tasks',                            { method: 'POST',  body: body(d) }),
  updateStatus:      (id, d)  => req(`/tasks/${id}/status`,               { method: 'PATCH', body: body(d) }),
  confirmStage:      (id)     => req(`/tasks/${id}/confirm-stage`,        { method: 'PATCH' }),
  updateNotes:       (id, d)  => req(`/tasks/${id}/notes`,                { method: 'PATCH', body: body(d) }),
  addMaterialReq:    (id, d)  => req(`/tasks/${id}/material-request`,     { method: 'POST',  body: body(d) }),
  reviewMaterialReq: (id, rId, d) => req(`/tasks/${id}/material-request/${rId}`, { method: 'PATCH', body: body(d) }),
  approve:           (id)     => req(`/tasks/${id}/approve`,              { method: 'PATCH' }),
};

// ─── Appointments ───
export const appointmentAPI = {
  getAll:  (status) => req(`/appointments${status ? '?status=' + status : ''}`),
  create:  (d)      => req('/appointments',       { method: 'POST',   body: body(d) }),
  update:  (id, d)  => req(`/appointments/${id}`, { method: 'PATCH',  body: body(d) }),
  remove:  (id)     => req(`/appointments/${id}`, { method: 'DELETE' }),
};

// ─── Notifications ───
export const notificationAPI = {
  getAll:      ()   => req('/notifications'),
  markAllRead: ()   => req('/notifications/read-all', { method: 'PATCH' }),
  markRead:    (id) => req(`/notifications/${id}/read`, { method: 'PATCH' }),
  remove:      (id) => req(`/notifications/${id}`,    { method: 'DELETE' }),
};

// ─── Reports ───
export const reportAPI = {
  overview:       () => req('/reports/overview'),
  customerReport: () => req('/reports/customer'),
};
