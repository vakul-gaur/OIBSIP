import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Only redirect to login on 401 — do NOT clear token on other errors
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const url = err.config?.url || '';
      // Only auto-logout if it's not a payment/order call (those have their own error handling)
      const isAuthCall = url.includes('/auth/') || url.includes('/admin/login');
      if (isAuthCall) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const adminLogin = (data) => API.post('/admin/login', data);
export const forgotPassword = (email) => API.post('/auth/forgot-password', { email });
export const resetPassword = (token, password) => API.post(`/auth/reset-password/${token}`, { password });
export const verifyEmail = (token) => API.get(`/auth/verify-email/${token}`);
export const getMe = () => API.get('/auth/me');

// Pizza builder
export const getPizzaOptions = () => API.get('/pizza/options');

// Orders
export const createOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my');
export const getOrder = (id) => API.get(`/orders/${id}`);
export const getAllOrders = () => API.get('/orders');
export const updateOrderStatus = (id, status) => API.patch(`/orders/${id}/status`, { status });

// Payment
export const createRazorpayOrder = (amount) => API.post('/payment/create-order', { amount });
export const verifyPayment = (data) => API.post('/payment/verify', data);

// Inventory
export const getInventory = () => API.get('/inventory');
export const updateInventory = (id, data) => API.patch(`/inventory/${id}`, data);
export const addInventoryItem = (data) => API.post('/inventory', data);
export const deleteInventoryItem = (id) => API.delete(`/inventory/${id}`);

export default API;
