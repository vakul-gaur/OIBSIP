import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { verifyEmail } from '../../utils/api';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const { data } = await verifyEmail(token);
        setMessage(data.message);
        setStatus('success');
      } catch (err) {
        setMessage(err.response?.data?.message || 'Verification failed');
        setStatus('error');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="auth-container">
      <div className="auth-card" style={{textAlign:'center'}}>
        {status === 'loading' && <><div style={{fontSize:48}}>⏳</div><p style={{marginTop:16}}>Verifying your email...</p></>}
        {status === 'success' && (
          <>
            <div style={{fontSize:56}}>✅</div>
            <h2 style={{marginTop:16,color:'#15803d'}}>Email Verified!</h2>
            <p style={{color:'#666',marginTop:8}}>{message}</p>
            <Link to="/login" className="btn btn-primary" style={{marginTop:24,display:'block'}}>Sign In Now</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <div style={{fontSize:56}}>❌</div>
            <h2 style={{marginTop:16,color:'#dc2626'}}>Verification Failed</h2>
            <p style={{color:'#666',marginTop:8}}>{message}</p>
            <Link to="/register" className="btn btn-primary" style={{marginTop:24,display:'block'}}>Register Again</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
