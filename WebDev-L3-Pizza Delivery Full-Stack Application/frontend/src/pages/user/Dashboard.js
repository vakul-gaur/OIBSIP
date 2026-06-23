import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import { getMyOrders } from '../../utils/api';

const statusBadge = (s) => {
  const map = {
    'Order Received': 'badge-received',
    'In Kitchen': 'badge-kitchen',
    'Sent to Delivery': 'badge-delivery',
    'Delivered': 'badge-delivered',
    'Cancelled': 'badge-cancelled',
  };
  return <span className={`badge ${map[s] || 'badge-received'}`}>{s}</span>;
};

const UserDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then(({ data }) => setOrders(data.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const active = orders.filter(o => !['Delivered','Cancelled'].includes(o.status));
  const recent = orders.slice(0, 5);

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <h1>Hello, {user?.name}! 👋</h1>
          <p>Ready to build your perfect pizza?</p>
        </div>

        {/* Hero CTA */}
        <div className="card" style={{background:'linear-gradient(135deg,#e53e3e,#c53030)',color:'white',marginBottom:24}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16}}>
            <div>
              <h2 style={{fontSize:24,fontWeight:800}}>🍕 Build Your Pizza</h2>
              <p style={{opacity:0.9,marginTop:4}}>Choose your base, sauce, cheese & toppings</p>
            </div>
            <Link to="/build-pizza" className="btn" style={{background:'white',color:'#e53e3e',fontWeight:700}}>
              Start Building →
            </Link>
          </div>
        </div>

        {/* Active orders */}
        {active.length > 0 && (
          <div style={{marginBottom:24}}>
            <h2 style={{marginBottom:16,fontWeight:700}}>🔴 Active Orders</h2>
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {active.map(order => (
                <Link to={`/order/${order._id}`} key={order._id} style={{textDecoration:'none'}}>
                  <div className="card" style={{display:'flex',alignItems:'center',justifyContent:'space-between',cursor:'pointer',transition:'transform .2s'}}
                    onMouseEnter={e=>e.currentTarget.style.transform='translateY(-2px)'}
                    onMouseLeave={e=>e.currentTarget.style.transform='none'}>
                    <div>
                      <div style={{fontWeight:600}}>Order #{order._id.slice(-6).toUpperCase()}</div>
                      <div style={{fontSize:13,color:'#666',marginTop:2}}>
                        {order.pizzaDetails?.baseName} • {order.pizzaDetails?.sauceName} • {order.pizzaDetails?.cheeseName}
                      </div>
                    </div>
                    <div style={{display:'flex',alignItems:'center',gap:16}}>
                      {statusBadge(order.status)}
                      <span style={{color:'#e53e3e',fontWeight:700}}>₹{order.totalAmount}</span>
                      <span style={{color:'#999'}}>Track →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Order history */}
        <div>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
            <h2 style={{fontWeight:700}}>📋 Order History</h2>
            <Link to="/my-orders" style={{color:'#e53e3e',fontSize:14,fontWeight:600}}>View all →</Link>
          </div>
          {loading ? (
            <div className="card text-center text-gray">Loading orders...</div>
          ) : recent.length === 0 ? (
            <div className="card text-center" style={{padding:40}}>
              <div style={{fontSize:48}}>🍕</div>
              <p style={{marginTop:12,color:'#666'}}>No orders yet! Build your first pizza.</p>
              <Link to="/build-pizza" className="btn btn-primary" style={{marginTop:16,display:'inline-flex'}}>Order Now</Link>
            </div>
          ) : (
            <div className="card table-wrapper">
              <table>
                <thead><tr><th>Order ID</th><th>Pizza</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {recent.map(o => (
                    <tr key={o._id}>
                      <td><Link to={`/order/${o._id}`} style={{color:'#e53e3e',fontWeight:600}}>#{o._id.slice(-6).toUpperCase()}</Link></td>
                      <td style={{fontSize:13}}>{o.pizzaDetails?.baseName} + {o.pizzaDetails?.sauceName}</td>
                      <td style={{fontWeight:600}}>₹{o.totalAmount}</td>
                      <td>{statusBadge(o.status)}</td>
                      <td style={{color:'#888',fontSize:13}}>{new Date(o.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UserDashboard;
