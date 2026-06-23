import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { getMyOrders } from '../../utils/api';

const statusBadge = (s) => {
  const map = { 'Order Received':'badge-received','In Kitchen':'badge-kitchen','Sent to Delivery':'badge-delivery','Delivered':'badge-delivered','Cancelled':'badge-cancelled' };
  return <span className={`badge ${map[s]||'badge-received'}`}>{s}</span>;
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then(({ data }) => setOrders(data.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <h1>📋 My Orders</h1>
          <p>Your complete order history</p>
        </div>

        {loading ? (
          <div className="card text-center text-gray" style={{padding:40}}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="card text-center" style={{padding:60}}>
            <div style={{fontSize:56}}>🍕</div>
            <h3 style={{marginTop:16}}>No orders yet</h3>
            <p style={{color:'#666',marginTop:8}}>Build your first pizza!</p>
            <Link to="/build-pizza" className="btn btn-primary" style={{marginTop:20,display:'inline-flex'}}>Order Now</Link>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            {orders.map(order => (
              <div key={order._id} className="card">
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:12}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:16}}>
                      Order #{order._id.slice(-6).toUpperCase()}
                    </div>
                    <div style={{color:'#666',fontSize:13,marginTop:4}}>
                      🫓 {order.pizzaDetails?.baseName} &bull;
                      🍅 {order.pizzaDetails?.sauceName} &bull;
                      🧀 {order.pizzaDetails?.cheeseName}
                    </div>
                    {order.pizzaDetails?.vegetableNames?.length > 0 && (
                      <div style={{fontSize:13,color:'#888',marginTop:2}}>
                        🥦 {order.pizzaDetails.vegetableNames.join(', ')}
                      </div>
                    )}
                    <div style={{fontSize:12,color:'#aaa',marginTop:6}}>
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div style={{textAlign:'right'}}>
                    {statusBadge(order.status)}
                    <div style={{fontWeight:800,fontSize:20,color:'#e53e3e',marginTop:8}}>₹{order.totalAmount}</div>
                    <Link to={`/order/${order._id}`} style={{color:'#e53e3e',fontSize:13,fontWeight:600,marginTop:8,display:'block'}}>
                      Track Order →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default MyOrders;
