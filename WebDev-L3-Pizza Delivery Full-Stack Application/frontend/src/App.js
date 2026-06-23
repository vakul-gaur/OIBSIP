import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import AdminLogin from './pages/auth/AdminLogin';

import UserDashboard from './pages/user/Dashboard';
import PizzaBuilder from './pages/user/PizzaBuilder';
import OrderSummary from './pages/user/OrderSummary';
import OrderTracking from './pages/user/OrderTracking';
import MyOrders from './pages/user/MyOrders';

import AdminDashboard from './pages/admin/Dashboard';
import AdminInventory from './pages/admin/Inventory';
import AdminOrders from './pages/admin/Orders';

const ProtectedRoute = ({ children, adminRequired }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',fontSize:'24px'}}>🍕 Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminRequired && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  if (!adminRequired && adminRequired !== undefined && user.role === 'admin') return <Navigate to="/admin" replace />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={user ? (user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/dashboard" element={<ProtectedRoute adminRequired={false}><UserDashboard /></ProtectedRoute>} />
      <Route path="/build-pizza" element={<ProtectedRoute adminRequired={false}><PizzaBuilder /></ProtectedRoute>} />
      <Route path="/order-summary" element={<ProtectedRoute adminRequired={false}><OrderSummary /></ProtectedRoute>} />
      <Route path="/order/:id" element={<ProtectedRoute adminRequired={false}><OrderTracking /></ProtectedRoute>} />
      <Route path="/my-orders" element={<ProtectedRoute adminRequired={false}><MyOrders /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute adminRequired><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/inventory" element={<ProtectedRoute adminRequired><AdminInventory /></ProtectedRoute>} />
      <Route path="/admin/orders" element={<ProtectedRoute adminRequired><AdminOrders /></ProtectedRoute>} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <AppRoutes />
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
