import axios, { AxiosResponse } from 'axios';
import { 
  ApiResponse, 
  User, 
  LoginCredentials, 
  Property, 
  Unit, 
  Lease, 
  WorkOrder, 
  Payment, 
  MessageThread, 
  Message 
} from '../types';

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
  login: (credentials: LoginCredentials): Promise<AxiosResponse<ApiResponse<{ token: string; user: User }>>> => 
    api.post('/auth/login', credentials),
  logout: (): Promise<AxiosResponse<ApiResponse<{ message: string }>>> => 
    api.post('/auth/logout'),
  getProfile: (): Promise<AxiosResponse<ApiResponse<User>>> => 
    api.get('/auth/me'),
  getUsers: (): Promise<AxiosResponse<ApiResponse<User[]>>> => 
    api.get('/auth/users'), // For demo purposes
};

// Tenant API
export const tenantAPI = {
  getTenant: () => api.get('/tenants'),
};

// Properties API
export const propertiesAPI = {
  getProperties: (): Promise<AxiosResponse<ApiResponse<Property[]>>> => 
    api.get('/properties'),
  getProperty: (id: string): Promise<AxiosResponse<ApiResponse<Property>>> => 
    api.get(`/properties/${id}`),
  createProperty: (data: Partial<Property>): Promise<AxiosResponse<ApiResponse<Property>>> => 
    api.post('/properties', data),
  updateProperty: (id: string, data: Partial<Property>): Promise<AxiosResponse<ApiResponse<Property>>> => 
    api.put(`/properties/${id}`, data),
  deleteProperty: (id: string): Promise<AxiosResponse<ApiResponse<void>>> => 
    api.delete(`/properties/${id}`),
};

// Units API
export const unitsAPI = {
  getUnits: (propertyId?: string, includeAll?: boolean): Promise<AxiosResponse<ApiResponse<Unit[]>>> => 
    api.get('/units', { 
      params: { 
        ...(propertyId && { propertyId }), 
        ...(includeAll && { includeAll: true, status: 'ALL' })
      } 
    }),
  getUnit: (id: string): Promise<AxiosResponse<ApiResponse<Unit>>> => 
    api.get(`/units/${id}`),
  createUnit: (data: Partial<Unit>): Promise<AxiosResponse<ApiResponse<Unit>>> => 
    api.post('/units', data),
  updateUnit: (id: string, data: Partial<Unit>): Promise<AxiosResponse<ApiResponse<Unit>>> => 
    api.put(`/units/${id}`, data),
  deleteUnit: (id: string): Promise<AxiosResponse<ApiResponse<void>>> => 
    api.delete(`/units/${id}`),
};

// Leases API
export const leasesAPI = {
  getLeases: (): Promise<AxiosResponse<ApiResponse<Lease[]>>> => 
    api.get('/leases'),
  getLease: (id: string): Promise<AxiosResponse<ApiResponse<Lease>>> => 
    api.get(`/leases/${id}`),
  createLease: (data: Partial<Lease>): Promise<AxiosResponse<ApiResponse<Lease>>> => 
    api.post('/leases', data),
  updateLease: (id: string, data: Partial<Lease>): Promise<AxiosResponse<ApiResponse<Lease>>> => 
    api.put(`/leases/${id}`, data),
  deleteLease: (id: string): Promise<AxiosResponse<ApiResponse<void>>> => 
    api.delete(`/leases/${id}`),
};

// Work Orders API
export const workOrdersAPI = {
  getWorkOrders: (status?: string): Promise<AxiosResponse<ApiResponse<WorkOrder[]>>> => 
    api.get('/workorders', { params: status ? { status } : {} }),
  getWorkOrder: (id: string): Promise<AxiosResponse<ApiResponse<WorkOrder>>> => 
    api.get(`/workorders/${id}`),
  createWorkOrder: (data: Partial<WorkOrder>): Promise<AxiosResponse<ApiResponse<WorkOrder>>> => 
    api.post('/workorders', data),
  updateWorkOrder: (id: string, data: Partial<WorkOrder>): Promise<AxiosResponse<ApiResponse<WorkOrder>>> => 
    api.put(`/workorders/${id}`, data),
  deleteWorkOrder: (id: string): Promise<AxiosResponse<ApiResponse<void>>> => 
    api.delete(`/workorders/${id}`),
};

// Payments API
export const paymentsAPI = {
  getPayments: (leaseId?: string): Promise<AxiosResponse<ApiResponse<Payment[]>>> => 
    api.get('/payments', { params: leaseId ? { leaseId } : {} }),
  getPayment: (id: string): Promise<AxiosResponse<ApiResponse<Payment>>> => 
    api.get(`/payments/${id}`),
  createPayment: (data: Partial<Payment>): Promise<AxiosResponse<ApiResponse<Payment>>> => 
    api.post('/payments', data),
  updatePayment: (id: string, data: Partial<Payment>): Promise<AxiosResponse<ApiResponse<Payment>>> => 
    api.put(`/payments/${id}`, data),
};

// Messages API
export const messagesAPI = {
  getThreads: (): Promise<AxiosResponse<ApiResponse<MessageThread[]>>> => 
    api.get('/messages/threads'),
  getMessages: (threadId: string): Promise<AxiosResponse<ApiResponse<Message[]>>> => 
    api.get(`/messages/threads/${threadId}`),
  createThread: (data: Partial<MessageThread>): Promise<AxiosResponse<ApiResponse<MessageThread>>> => 
    api.post('/messages/threads', data),
  sendMessage: (threadId: string, data: { message: string }): Promise<AxiosResponse<ApiResponse<Message>>> => 
    api.post(`/messages/threads/${threadId}/messages`, data),
};

// Users API
export const usersAPI = {
  getUsers: (): Promise<AxiosResponse<ApiResponse<User[]>>> => 
    api.get('/users'),
  getUser: (id: string): Promise<AxiosResponse<ApiResponse<User>>> => 
    api.get(`/users/${id}`),
  createUser: (data: Partial<User>): Promise<AxiosResponse<ApiResponse<User>>> => 
    api.post('/users', data),
  updateUser: (id: string, data: Partial<User>): Promise<AxiosResponse<ApiResponse<User>>> => 
    api.put(`/users/${id}`, data),
  deleteUser: (id: string): Promise<AxiosResponse<ApiResponse<void>>> => 
    api.delete(`/users/${id}`),
};

export default api;