const API = 'http://localhost:3001/api';

function getToken() {
  return localStorage.getItem('token');
}

function headers(extra = {}) {
  const h = { 'Content-Type': 'application/json', ...extra };
  const t = getToken();
  if (t) h['Authorization'] = `Bearer ${t}`;
  return h;
}

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: headers(options.headers)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.error || 'Ошибка');
  return data;
}

export const api = {
  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  // Tutors
  getTutors: (params = '') => request(`/tutors?${params}`),
  getTutor: (id) => request(`/tutors/${id}`),

  // Reviews
  createReview: (body) => request('/reviews', { method: 'POST', body: JSON.stringify(body) }),
  deleteReview: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),

  // Bookings
  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  getMyBookings: () => request('/bookings/my'),
  updateBookingStatus: (id, status) => request(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Chat
  getMessages: () => request('/chat'),
  sendMessage: (message) => request('/chat', { method: 'POST', body: JSON.stringify({ message }) }),

  getAdminStats: () => request('/admin/stats'),
  getAdminUsers: () => request('/admin/users'),
  deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  updateUserRole: (id, role) => request(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  getAdminTutors: () => request('/admin/tutors'),
  deleteTutor: (id) => request(`/admin/tutors/${id}`, { method: 'DELETE' }),
  getAdminReviews: () => request('/admin/reviews'),
  deleteAdminReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),
  getAdminBookings: () => request('/admin/bookings'),
  getAdminChat: () => request('/admin/chat'),

  // Admin — заявки репетиторов
  getAdminApplications: () => request('/admin/applications'),
  approveApplication: (id) => request(`/admin/applications/${id}/approve`, { method: 'PATCH' }),
  rejectApplication: (id, note) => request(`/admin/applications/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ adminNote: note }) }),

  // Admin — изменения профиля
  getAdminProfileChanges: () => request('/admin/profile-changes'),
  approveProfileChange: (id) => request(`/admin/profile-changes/${id}/approve`, { method: 'PATCH' }),
  rejectProfileChange: (id, note) => request(`/admin/profile-changes/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ adminNote: note }) }),

  // Заявка на репетитора (для студента)
  submitApplication: (body) => request('/applications', { method: 'POST', body: JSON.stringify(body) }),
  getMyApplication: () => request('/applications/my'),

  // Профиль репетитора
  getTutorProfile: () => request('/tutor/profile'),
  submitProfileChange: (body) => request('/tutor/changes', { method: 'POST', body: JSON.stringify(body) }),
};
