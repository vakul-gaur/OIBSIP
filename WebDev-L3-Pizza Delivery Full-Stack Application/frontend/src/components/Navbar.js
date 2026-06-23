import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  if (user.role === 'admin') {
    return (
      <nav className="navbar">
        <Link to="/admin" className="navbar-brand">🍕 PizzaAdmin</Link>
        <div className="navbar-nav">
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/inventory">Inventory</Link>
          <Link to="/admin/orders">Orders</Link>
          <span className="navbar-user">👤 {user.name}</span>
          <button className="btn btn-outline" style={{padding:'8px 16px',fontSize:'13px'}} onClick={handleLogout}>Logout</button>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">🍕 PizzaHub</Link>
      <div className="navbar-nav">
        <Link to="/dashboard">Home</Link>
        <Link to="/build-pizza">Build Pizza</Link>
        <Link to="/my-orders">My Orders</Link>
        <span className="navbar-user">👤 {user.name}</span>
        <button className="btn btn-outline" style={{padding:'8px 16px',fontSize:'13px'}} onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
