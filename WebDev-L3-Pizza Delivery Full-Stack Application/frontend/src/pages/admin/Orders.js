import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import { getAllOrders, updateOrderStatus } from '../../utils/api';

const STATUS_OPTIONS = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered', 'Cancelled'];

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

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const socketRef = useRef(null);

  const load = () => {
    setLoading(true);
    getAllOrders()
      .then(({ data }) => setOrders(data.orders))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();

    socketRef.current = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    socketRef.current.emit('join_admin');
    socketRef.current.on('new_order', ({ order }) => {
      setOrders(prev => [order, ...prev]);
      toast('🍕 New order received!', { icon: '🔔', duration: 5000 });
    });

    return () => socketRef.current?.disconnect();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(p => ({ ...p, [orderId]: true }));
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      toast.success(`Status updated to "${newStatus}"`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(p => ({ ...p, [orderId]: false }));
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <h1>📋 Order Management</h1>
          <p>View and update all incoming orders in real-time</p>
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
          {['all', ...STATUS_OPTIONS].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className="btn" style={{
                padding: '8px 14px', fontSize: 12,
                background: filter === s ? '#e53e3e' : '#f7f7f7',
                color: filter === s ? 'white' : '#444',
                border: 'none',
              }}>
              {s === 'all' ? `All (${orders.length})` : `${s} (${orders.filter(o => o.status === s).length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card text-center" style={{ padding: 40, color: '#666' }}>Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="card text-center" style={{ padding: 60 }}>
            <div style={{ fontSize: 48 }}>📭</div>
            <p style={{ color: '#666', marginTop: 12 }}>No orders found</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filtered.map(order => (
              <div key={order._id} className="card">
                {/* Order header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>
                        #{order._id.slice(-6).toUpperCase()}
                      </div>
                      <div style={{ fontSize: 13, color: '#888', marginTop: 2 }}>
                        👤 {order.user?.name || 'Unknown'} &bull; {order.user?.email}
                      </div>
                      <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    {statusBadge(order.status)}
                    <span style={{ fontWeight: 700, color: '#e53e3e', fontSize: 16 }}>₹{order.totalAmount}</span>

                    {/* Status update dropdown */}
                    <select
                      value={order.status}
                      disabled={updating[order._id]}
                      onChange={e => handleStatusChange(order._id, e.target.value)}
                      style={{ fontSize: 13, padding: '6px 10px' }}>
                      {STATUS_OPTIONS.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>

                    <button
                      className="btn btn-secondary"
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                      {expanded === order._id ? 'Hide' : 'Details'}
                    </button>
                  </div>
                </div>

                {/* Expanded details */}
                {expanded === order._id && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div>
                        <h4 style={{ fontWeight: 700, marginBottom: 10, color: '#444' }}>🍕 Pizza Details</h4>
                        {[
                          ['Base', order.pizzaDetails?.baseName],
                          ['Sauce', order.pizzaDetails?.sauceName],
                          ['Cheese', order.pizzaDetails?.cheeseName],
                          ['Vegetables', order.pizzaDetails?.vegetableNames?.join(', ') || 'None'],
                        ].map(([k, v]) => (
                          <div key={k} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: 13 }}>
                            <span style={{ color: '#888', minWidth: 70 }}>{k}:</span>
                            <span style={{ fontWeight: 600 }}>{v}</span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <h4 style={{ fontWeight: 700, marginBottom: 10, color: '#444' }}>📍 Delivery Address</h4>
                        {order.deliveryAddress ? (
                          <div style={{ fontSize: 13, color: '#555', lineHeight: 1.8 }}>
                            {order.deliveryAddress.street}<br />
                            {order.deliveryAddress.city}, {order.deliveryAddress.state}<br />
                            {order.deliveryAddress.pincode}
                          </div>
                        ) : <span style={{ color: '#aaa', fontSize: 13 }}>No address</span>}
                      </div>
                    </div>

                    {/* Status history */}
                    <div style={{ marginTop: 16 }}>
                      <h4 style={{ fontWeight: 700, marginBottom: 10, color: '#444' }}>🕐 Status History</h4>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {order.statusHistory?.map((h, i) => (
                          <div key={i} style={{
                            padding: '6px 12px', background: '#f7f7f7',
                            borderRadius: 8, fontSize: 12,
                          }}>
                            <strong>{h.status}</strong>
                            <div style={{ color: '#888' }}>{new Date(h.timestamp).toLocaleTimeString()}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default AdminOrders;
