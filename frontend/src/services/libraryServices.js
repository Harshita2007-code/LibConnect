
import { apiRequest } from './api';

// Authentication
export const authService = {
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
  forgotPassword: (email) =>
    apiRequest('/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (payload) =>
    apiRequest('/auth/reset-password', { method: 'POST', body: payload }),
  changePassword: (payload) =>
    apiRequest('/auth/change-password', { method: 'PATCH', body: payload }),
};

// Books
export const bookService = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/books${suffix}`);
  },
  getById: (bookId) => apiRequest(`/books/${bookId}`),
  create: (payload) => apiRequest('/books', { method: 'POST', body: payload }),
  update: (bookId, payload) =>
    apiRequest(`/books/${bookId}`, { method: 'PATCH', body: payload }),
  archive: (bookId) => apiRequest(`/books/${bookId}`, { method: 'DELETE' }),
  listCopies: (bookId) => apiRequest(`/books/${bookId}/copies`),
  addCopy: (bookId, payload) =>
    apiRequest(`/books/${bookId}/copies`, { method: 'POST', body: payload }),
  updateCopy: (copyId, payload) =>
    apiRequest(`/copies/${copyId}`, { method: 'PATCH', body: payload }),
};

// Users
export const userService = {
  list: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest(`/users${suffix}`);
  },
  getMe: () => apiRequest('/users/me'),
  updateMe: (payload) => apiRequest('/users/me', { method: 'PATCH', body: payload }),
  updateStatus: (userId, accountStatus) =>
    apiRequest(`/users/${userId}/status`, {
      method: 'PATCH',
      body: { accountStatus },
    }),
};

// Loans
export const loanService = {
  issue: (payload) => apiRequest('/loans/issue', { method: 'POST', body: payload }),
  checkout: (payload) => apiRequest('/loans/checkout', { method: 'POST', body: payload }),
  mine: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/loans/mine${qs ? `?${qs}` : ''}`);
  },
  listAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/loans${qs ? `?${qs}` : ''}`);
  },
  returnLoan: (loanId, condition) =>
    apiRequest(`/loans/${loanId}/return`, {
      method: 'PATCH',
      body: condition ? { condition } : {},
    }),
  renewLoan: (loanId) => apiRequest(`/loans/${loanId}/renew`, { method: 'POST' }),
  settleFine: (loanId, payload) =>
    apiRequest(`/loans/${loanId}/fine`, { method: 'PATCH', body: payload }),
};

// Reservations
export const reservationService = {
  create: (bookId) => apiRequest('/reservations', { method: 'POST', body: { bookId } }),
  mine: (params = {}) =>
    apiRequest(`/reservations/mine?${new URLSearchParams({ limit: 100, ...params })}`),
  listAll: (params = {}) =>
    apiRequest(`/reservations?${new URLSearchParams({ limit: 100, ...params })}`),
  cancel: (reservationId) =>
    apiRequest(`/reservations/${reservationId}/cancel`, { method: 'PATCH' }),
  allocateNext: (bookId) =>
    apiRequest(`/reservations/book/${bookId}/allocate`, { method: 'POST' }),
};

// Book requests
export const requestService = {
  create: (payload) => apiRequest('/requests', { method: 'POST', body: payload }),
  mine: (params = {}) =>
    apiRequest(`/requests/mine?${new URLSearchParams({ limit: 100, ...params })}`),
  listAll: (params = {}) =>
    apiRequest(`/requests?${new URLSearchParams({ limit: 100, ...params })}`),
  review: (requestId, payload) =>
    apiRequest(`/requests/${requestId}/review`, { method: 'PATCH', body: payload }),
};

// Announcements
export const announcementService = {
  list: () => apiRequest('/announcements'),
  create: (payload) => apiRequest('/announcements', { method: 'POST', body: payload }),
  update: (id, payload) =>
    apiRequest(`/announcements/${id}`, { method: 'PATCH', body: payload }),
  remove: (id) => apiRequest(`/announcements/${id}`, { method: 'DELETE' }),
};

// Notifications
export const notificationService = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/notifications${qs ? `?${qs}` : ''}`);
  },
  markRead: (id) => apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest('/notifications/read-all', { method: 'PATCH' }),
};

// Analytics
export const analyticsService = {
  overview: () => apiRequest('/analytics/overview'),
  borrowing: () => apiRequest('/analytics/borrowing'),
  popularBooks: () => apiRequest('/analytics/popular-books'),
};

// Reading lists, progress and StudyMate
export const readingService = {
  listReadingLists: () => apiRequest('/reading-lists'),
  createReadingList: (payload) =>
    apiRequest('/reading-lists', { method: 'POST', body: payload }),
  updateReadingList: (id, payload) =>
    apiRequest(`/reading-lists/${id}`, { method: 'PATCH', body: payload }),
  deleteReadingList: (id) =>
    apiRequest(`/reading-lists/${id}`, { method: 'DELETE' }),

  getAllProgress: () => apiRequest('/reading-progress'),
  getBookProgress: (bookId) => apiRequest(`/reading-progress/${bookId}`),
  upsertProgress: (payload) =>
    apiRequest('/reading-progress', { method: 'POST', body: payload }),

  requestDigitalAccess: (bookId) =>
    apiRequest(`/digital-books/${bookId}/access`, { method: 'POST' }),

  listNotes: (bookId) =>
    apiRequest(`/studymate/notes${bookId ? `?bookId=${bookId}` : ''}`),
  createNote: (payload) =>
    apiRequest('/studymate/notes', { method: 'POST', body: payload }),
  updateNote: (id, payload) =>
    apiRequest(`/studymate/notes/${id}`, { method: 'PATCH', body: payload }),
  deleteNote: (id) =>
    apiRequest(`/studymate/notes/${id}`, { method: 'DELETE' }),

  listFlashcards: (bookId) =>
    apiRequest(`/studymate/flashcards${bookId ? `?bookId=${bookId}` : ''}`),
  createFlashcard: (payload) =>
    apiRequest('/studymate/flashcards', { method: 'POST', body: payload }),
  updateFlashcardStatus: (id, status) =>
    apiRequest(`/studymate/flashcards/${id}`, {
      method: 'PATCH',
      body: { status },
    }),

  listQuizzes: () => apiRequest('/studymate/quizzes'),
  submitQuizAttempt: (quizId, answers) =>
    apiRequest(`/studymate/quizzes/${quizId}/attempt`, {
      method: 'POST',
      body: { answers },
    }),
};

// Librarian settings
export const settingsService = {
  get: () => apiRequest('/settings'),
  update: (payload) => apiRequest('/settings', { method: 'PATCH', body: payload }),
  runMaintenance: () => apiRequest('/settings/maintenance', { method: 'POST' }),
};

// Audit logs
export const auditService = {
  list: ({ page = 1, limit = 15, entityType, action } = {}) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (entityType) params.set('entityType', entityType);
    if (action) params.set('action', action);
    return apiRequest(`/audit-logs?${params.toString()}`);
  },
};
