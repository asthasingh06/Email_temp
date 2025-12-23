import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Templates API
export const templatesAPI = {
  getAll: () => api.get('/templates'),
  getById: (id) => api.get(`/templates/${id}`),
  create: (data) => api.post('/templates', data),
  update: (id, data) => api.put(`/templates/${id}`, data),
  delete: (id) => api.delete(`/templates/${id}`),
};

// Contacts API
export const contactsAPI = {
  getAll: (categoryId) => {
    const url = categoryId ? `/contacts?categoryId=${categoryId}` : '/contacts';
    return api.get(url);
  },
  getById: (id) => api.get(`/contacts/${id}`),
  create: (data) => api.post('/contacts', data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  delete: (id) => api.delete(`/contacts/${id}`),
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Emails API
export const emailsAPI = {
  sendBulk: (data) => api.post('/emails/send-bulk', data),
  sendTest: (data) => api.post('/emails/send-test', data),
  getLogs: () => api.get('/emails/logs'),
};

// Inbox API
export const inboxAPI = {
  getAll: (limit) => api.get(`/inbox${limit ? `?limit=${limit}` : ''}`),
  getById: (id) => api.get(`/inbox/${id}`),
  markAsRead: (id) => api.put(`/inbox/${id}/read`),
  delete: (id) => api.delete(`/inbox/${id}`),
  getUnreadCount: () => api.get('/inbox/stats/unread'),
};

export default api;

