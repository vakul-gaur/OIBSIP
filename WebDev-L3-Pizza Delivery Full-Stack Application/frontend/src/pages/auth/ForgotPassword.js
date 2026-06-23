import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { forgotPassword } from '../../utils/api';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (sent) return (
    <div className="auth-container">
      <div className="auth-card" style={{textAlign:'center'}}>
        <div style={{fontSize:56}}>📬</div>
        <h2 style={{marginTop:16}}>Reset link sent!</h2>
        <p style={{color:'#666',marginTop:8}}>Check your email for a password reset link. It expires in 1 hour.</p>
        <Link to="/login" className="btn btn-primary" style={{marginTop:24,display:'block'}}>Back to Login</Link>
      </div>
    </div>
  );

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">🔐</div>
        <h1 className="auth-title">Forgot Password</h1>
        <p className="auth-subtitle">Enter your email to receive a reset link</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="you@example.com" value={email}
              onChange={e => setEmail(e.target.value)} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
        <div className="auth-links"><Link to="/login">← Back to Login</Link></div>
      </div>
    </div>
  );
};

export default ForgotPassword;
