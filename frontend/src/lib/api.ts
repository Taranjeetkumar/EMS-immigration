import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/updatedetails', data),
  updatePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/auth/updatepassword', data),
};

// Employee API
export const employeeAPI = {
  getAll: (params?: any) => api.get('/employees', { params }),
  getOne: (id: string) => api.get(`/employees/${id}`),
  create: (data: any) => api.post('/employees', data),
  update: (id: string, data: any) => api.put(`/employees/${id}`, data),
  delete: (id: string) => api.delete(`/employees/${id}`),
  addDocument: (id: string, data: any) => api.post(`/employees/${id}/documents`, data),
  deleteDocument: (id: string, docId: string) => api.delete(`/employees/${id}/documents/${docId}`),
};

// Client API
export const clientAPI = {
  getAll: (params?: any) => api.get('/clients', { params }),
  getOne: (id: string) => api.get(`/clients/${id}`),
  create: (data: any) => api.post('/clients', data),
  update: (id: string, data: any) => api.put(`/clients/${id}`, data),
  delete: (id: string) => api.delete(`/clients/${id}`),
  addPayment: (id: string, data: any) => api.post(`/clients/${id}/payments`, data),
  addDocument: (id: string, data: any) => api.post(`/clients/${id}/documents`, data),
  deleteDocument: (id: string, docId: string) => api.delete(`/clients/${id}/documents/${docId}`),
  updateStatus: (id: string, data: any) => api.put(`/clients/${id}/status`, data),
};

// Attendance API
export const attendanceAPI = {
  getAll: (params?: any) => api.get('/attendance', { params }),
  getToday: () => api.get('/attendance/today'),
  getSummary: (employeeId: string, params: any) =>
    api.get(`/attendance/summary/${employeeId}`, { params }),
  create: (data: any) => api.post('/attendance', data),
  update: (id: string, data: any) => api.put(`/attendance/${id}`, data),
  delete: (id: string) => api.delete(`/attendance/${id}`),
};

// Leave API
export const leaveAPI = {
  getAll: (params?: any) => api.get('/leaves', { params }),
  getOne: (id: string) => api.get(`/leaves/${id}`),
  create: (data: any) => api.post('/leaves', data),
  update: (id: string, data: any) => api.put(`/leaves/${id}`, data),
  delete: (id: string) => api.delete(`/leaves/${id}`),
  approve: (id: string, data?: any) => api.put(`/leaves/${id}/approve`, data),
  reject: (id: string, data: any) => api.put(`/leaves/${id}/reject`, data),
};

// Salary API
export const salaryAPI = {
  getAll: (params?: any) => api.get('/salary', { params }),
  getOne: (id: string) => api.get(`/salary/${id}`),
  getEmployeeHistory: (employeeId: string) => api.get(`/salary/employee/${employeeId}`),
  generate: (data: any) => api.post('/salary', data),
  update: (id: string, data: any) => api.put(`/salary/${id}`, data),
  delete: (id: string) => api.delete(`/salary/${id}`),
  markPaid: (id: string, data: any) => api.put(`/salary/${id}/mark-paid`, data),
};

// Transaction API
export const transactionAPI = {
  getAll: (params?: any) => api.get('/transactions', { params }),
  getOne: (id: string) => api.get(`/transactions/${id}`),
  getSummary: (params?: any) => api.get('/transactions/summary', { params }),
  getCashFlow: (params?: any) => api.get('/transactions/cashflow', { params }),
  create: (data: any) => api.post('/transactions', data),
  update: (id: string, data: any) => api.put(`/transactions/${id}`, data),
  delete: (id: string) => api.delete(`/transactions/${id}`),
};

// File upload API
export const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};
