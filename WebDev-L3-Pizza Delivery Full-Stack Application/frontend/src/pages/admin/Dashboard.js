import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import { getAllOrders, getInventory } from '../../utils/api';

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);

  useEffect(() => {
    Promise.all([getAllOrders(), getInventory()])
      .then(([{ data: od }, { data: inv }]) => {
        setOrders(od.orders);
        setInventory(inv.items);
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));

    // Socket for new orders
    socketRef.current = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    socketRef.current.emit('join_admin');
    socketRef.current.on('new_order', ({ order }) => {
      setOrders(prev => [order, ...prev]);
      toast('🍕 New order received!', { icon: '🔔' });
    });
    socketRef.current.on('low_stock_alert', ({ items }) => {
      toast(`⚠️ Low stock: ${items.map(i => i.name).join(', ')}`, { duration: 8000 });
    });

    return () => socketRef.current?.disconnect();
  }, []);

  const stats = {
    total: orders.length,
    active: orders.filter(o => !['Delivered','Cancelled'].includes(o.status)).length,
    revenue: orders.filter(o => o.payment?.status === 'paid').reduce((a, o) => a + o.totalAmount, 0),
    lowStock: inventory.filter(i => i.stock < (i.alertThreshold || 20)).length,
  };

  const recent = orders.slice(0, 8);
  const statusBadge = (s) => {
    const map = { 'Order Received':'badge-received','In Kitchen':'badge-kitchen','Sent to Delivery':'badge-delivery','Delivered':'badge-delivered','Cancelled':'badge-cancelled' };
    return <span className={`badge ${map[s]||'badge-received'}`}>{s}</span>;
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <h1>🛡️ Admin Dashboard</h1>
          <p>Overview of your pizza business</p>
        </div>

        {/* Stats */}
        <div className="grid-3" style={{marginBottom:28}}>
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card" style={{borderLeftColor:'#f59e0b'}}>
            <div className="stat-value" style={{color:'#f59e0b'}}>{stats.active}</div>
            <div className="stat-label">Active Orders</div>
          </div>
          <div className="stat-card" style={{borderLeftColor:'#10b981'}}>
            <div className="stat-value" style={{color:'#10b981'}}>₹{stats.revenue.toLocaleString()}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>

        {stats.lowStock > 0 && (
          <div className="alert alert-error" style={{marginBottom:24}}>
            ⚠️ <strong>{stats.lowStock} inventory items</strong> are running low!{' '}
            <Link to="/admin/inventory" style={{color:'#dc2626',fontWeight:700}}>View Inventory →</Link>
          </div>
        )}

        <div className="grid-2">
          {/* Recent orders */}
          <div className="card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <h2 style={{fontWeight:700}}>Recent Orders</h2>
              <Link to="/admin/orders" style={{color:'#e53e3e',fontSize:13,fontWeight:600}}>View all →</Link>
            </div>
            {loading ? <p style={{color:'#666'}}>Loading...</p> : recent.length === 0 ? (
              <p style={{color:'#666'}}>No orders yet</p>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {recent.map(o => (
                  <div key={o._id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                    <div>
                      <div style={{fontWeight:600,fontSize:14}}>#{o._id.slice(-6).toUpperCase()}</div>
                      <div style={{fontSize:12,color:'#888'}}>{o.user?.name || 'User'} &bull; ₹{o.totalAmount}</div>
                    </div>
                    {statusBadge(o.status)}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low stock */}
          <div className="card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <h2 style={{fontWeight:700}}>Low Stock Items</h2>
              <Link to="/admin/inventory" style={{color:'#e53e3e',fontSize:13,fontWeight:600}}>Manage →</Link>
            </div>
            {loading ? <p style={{color:'#666'}}>Loading...</p> : (
              inventory.filter(i => i.stock < (i.alertThreshold || 20)).length === 0 ? (
                <p style={{color:'#15803d',fontWeight:600}}>✅ All items well stocked!</p>
              ) : (
                inventory.filter(i => i.stock < (i.alertThreshold || 20)).map(item => (
                  <div key={item._id} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                    <div>
                      <div style={{fontWeight:600,fontSize:14}}>{item.name}</div>
                      <div style={{fontSize:12,color:'#888',textTransform:'capitalize'}}>{item.category}</div>
                    </div>
                    <span className="stock-low">{item.stock} left</span>
                  </div>
                ))
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
