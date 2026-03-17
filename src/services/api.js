import axios from 'axios';

const API_URL = 'https://cmsback.sampaarsh.cloud';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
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

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
};

// Admin API
export const adminAPI = {
  getClinic: () => api.get('/admin/clinic'),
  getUsers: () => api.get('/admin/users'),
  createUser: (userData) => api.post('/admin/users', userData),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
};

// Appointment API
export const appointmentAPI = {
  getMyAppointments: () => api.get('/appointments/my'),
  getAppointment: (id) => api.get(`/appointments/${id}`),
  createAppointment: (data) => api.post('/appointments', data),
};

// Queue API
export const queueAPI = {
  getQueue: (date) => api.get(`/queue?date=${date}`),
  updateQueueStatus: (id, status) => api.patch(`/queue/${id}`, { status }),
};

// Doctor API
export const doctorAPI = {
  getTodayQueue: () => api.get('/doctor/queue'),
  addPrescription: (appointmentId, data) => api.post(`/prescriptions/${appointmentId}`, data),
  addReport: (appointmentId, data) => api.post(`/reports/${appointmentId}`, data),
};

// Patient API
export const patientAPI = {
  getMyPrescriptions: () => api.get('/prescriptions/my'),
  getMyReports: () => api.get('/reports/my'),
};

export default api;
