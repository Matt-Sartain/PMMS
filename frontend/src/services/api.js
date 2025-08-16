import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api/v1',
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  getUsers: () => api.get('/auth/users'), // For demo purposes
};

// Tenant API
export const tenantAPI = {
  getTenant: () => api.get('/tenants'),
};

// Properties API
export const propertiesAPI = {
  getProperties: () => api.get('/properties'),
  getProperty: (id) => api.get(`/properties/${id}`),
  createProperty: (data) => api.post('/properties', data),
  updateProperty: (id, data) => api.put(`/properties/${id}`, data),
  deleteProperty: (id) => api.delete(`/properties/${id}`),
};

// Units API
export const unitsAPI = {
  getUnits: (propertyId) => api.get('/units', { params: propertyId ? { propertyId } : {} }),
  getUnit: (id) => api.get(`/units/${id}`),
  createUnit: (data) => api.post('/units', data),
  updateUnit: (id, data) => api.put(`/units/${id}`, data),
  deleteUnit: (id) => api.delete(`/units/${id}`),
};

// Leases API
export const leasesAPI = {
  getLeases: () => api.get('/leases'),
  getLease: (id) => api.get(`/leases/${id}`),
  createLease: (data) => api.post('/leases', data),
  updateLease: (id, data) => api.put(`/leases/${id}`, data),
  deleteLease: (id) => api.delete(`/leases/${id}`),
};

// Work Orders API
export const workOrdersAPI = {
  getWorkOrders: (status) => api.get('/workorders', { params: status ? { status } : {} }),
  getWorkOrder: (id) => api.get(`/workorders/${id}`),
  createWorkOrder: (data) => api.post('/workorders', data),
  updateWorkOrder: (id, data) => api.put(`/workorders/${id}`, data),
  deleteWorkOrder: (id) => api.delete(`/workorders/${id}`),
};

// Payments API
export const paymentsAPI = {
  getPayments: (leaseId) => api.get('/payments', { params: leaseId ? { leaseId } : {} }),
  getPayment: (id) => api.get(`/payments/${id}`),
  createPayment: (data) => api.post('/payments', data),
  updatePayment: (id, data) => api.put(`/payments/${id}`, data),
};

// Messages API
export const messagesAPI = {
  getThreads: () => api.get('/messages/threads'),
  getMessages: (threadId) => api.get(`/messages/threads/${threadId}`),
  createThread: (data) => api.post('/messages/threads', data),
  sendMessage: (threadId, data) => api.post(`/messages/threads/${threadId}/messages`, data),
};

// Users API
export const usersAPI = {
  getUsers: () => api.get('/users'),
  getUser: (id) => api.get(`/users/${id}`),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

export default api;