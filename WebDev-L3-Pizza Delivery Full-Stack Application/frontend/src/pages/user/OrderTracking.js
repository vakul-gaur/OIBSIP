import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import Navbar from '../../components/Navbar';
import { getOrder } from '../../utils/api';

const STATUS_STEPS = ['Order Received', 'In Kitchen', 'Sent to Delivery', 'Delivered'];

const statusBadge = (s) => {
  const map = { 'Order Received':'badge-received','In Kitchen':'badge-kitchen','Sent to Delivery':'badge-delivery','Delivered':'badge-delivered','Cancelled':'badge-cancelled' };
  return <span className={`badge ${map[s]||'badge-received'}`}>{s}</span>;
};

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);

  useEffect(() => {
    getOrder(id)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));

    // Connect socket
    socketRef.current = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    socketRef.current.emit('join_order', id);

    socketRef.current.on('order_status_update', ({ orderId, status }) => {
      if (orderId === id) {
        setOrder(prev => prev ? { ...prev, status } : prev);
      }
    });

    // Poll every 30s as fallback
    const poll = setInterval(() => {
      getOrder(id).then(({ data }) => setOrder(data.order)).catch(() => {});
    }, 30000);

    return () => {
      socketRef.current?.disconnect();
      clearInterval(poll);
    };
  }, [id]);

  if (loading) return <><Navbar /><div className="page text-center">Loading order...</div></>;
  if (!order) return <><Navbar /><div className="page">Order not found. <Link to="/my-orders" style={{color:'#e53e3e'}}>View orders</Link></div></>;

  const stepIndex = STATUS_STEPS.indexOf(order.status);
  const isCancelled = order.status === 'Cancelled';

  return (
    <>
      <Navbar />
      <div className="page">
        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24}}>
          <Link to="/my-orders" style={{color:'#e53e3e',fontSize:14}}>← My Orders</Link>
        </div>

        <div className="page-header">
          <h1>Track Order #{id.slice(-6).toUpperCase()}</h1>
          <p style={{marginTop:4}}>{statusBadge(order.status)}</p>
        </div>

        {/* Progress bar */}
        {!isCancelled && (
          <div className="card" style={{marginBottom:24}}>
            <h2 style={{fontWeight:700,marginBottom:24}}>📦 Order Progress</h2>
            <div style={{display:'flex',justifyContent:'space-between',position:'relative'}}>
              <div style={{position:'absolute',top:20,left:'5%',right:'5%',height:4,background:'#f0f0f0',zIndex:0}}>
                <div style={{
                  height:'100%', background:'#e53e3e',
                  width: stepIndex === -1 ? '0%' : `${(stepIndex / (STATUS_STEPS.length - 1)) * 100}%`,
                  transition:'width 0.5s ease',
                }} />
              </div>
              {STATUS_STEPS.map((s, i) => {
                const done = i <= stepIndex;
                const active = i === stepIndex;
                return (
                  <div key={s} style={{display:'flex',flexDirection:'column',alignItems:'center',zIndex:1,flex:1}}>
                    <div style={{
                      width:40,height:40,borderRadius:'50%',
                      background: done ? '#e53e3e' : '#f0f0f0',
                      display:'flex',alignItems:'center',justifyContent:'center',
                      color: done ? 'white' : '#999', fontWeight:700, fontSize:16,
                      border: active ? '3px solid #c53030' : '3px solid transparent',
                      transition:'all .3s',
                    }}>
                      {done ? (i === stepIndex ? ['📦','👨‍🍳','🛵','✅'][i] : '✓') : i+1}
                    </div>
                    <div style={{marginTop:8,fontSize:12,fontWeight:600,color:done?'#e53e3e':'#999',textAlign:'center',maxWidth:80}}>
                      {s}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isCancelled && (
          <div className="alert alert-error" style={{marginBottom:24}}>
            ❌ This order has been cancelled.
          </div>
        )}

        <div className="grid-2">
          {/* Pizza details */}
          <div className="card">
            <h2 style={{fontWeight:700,marginBottom:16}}>🍕 Pizza Details</h2>
            {[
              ['Base', order.pizzaDetails?.baseName],
              ['Sauce', order.pizzaDetails?.sauceName],
              ['Cheese', order.pizzaDetails?.cheeseName],
              ['Vegetables', order.pizzaDetails?.vegetableNames?.join(', ') || 'None'],
            ].map(([k, v]) => (
              <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid #f5f5f5'}}>
                <span style={{color:'#666'}}>{k}</span>
                <span style={{fontWeight:600}}>{v}</span>
              </div>
            ))}
            <div style={{display:'flex',justifyContent:'space-between',padding:'14px 0',fontWeight:700}}>
              <span>Total Paid</span>
              <span style={{color:'#e53e3e',fontSize:20}}>₹{order.totalAmount}</span>
            </div>
          </div>

          {/* Status history */}
          <div className="card">
            <h2 style={{fontWeight:700,marginBottom:16}}>🕐 Status History</h2>
            <div className="timeline">
              {order.statusHistory?.map((h, i) => (
                <div className="timeline-item" key={i}>
                  <div className={`timeline-dot ${i === order.statusHistory.length - 1 ? 'active' : 'done'}`} />
                  <div style={{fontWeight:600}}>{h.status}</div>
                  <div style={{fontSize:12,color:'#888',marginTop:2}}>{new Date(h.timestamp).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{marginTop:16,padding:'12px 16px',background:'#f9f9f9',borderRadius:10,fontSize:13,color:'#666'}}>
          🔄 This page updates automatically via real-time tracking. You can also refresh to see the latest status.
        </div>
      </div>
    </>
  );
};

export default OrderTracking;
