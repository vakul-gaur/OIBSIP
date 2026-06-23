import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import { createRazorpayOrder, verifyPayment, createOrder } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const OrderSummary = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [address, setAddress] = useState({ street: '', city: '', state: '', pincode: '' });
  const [loading, setLoading] = useState(false);

  if (!state) return (
    <>
      <Navbar />
      <div className="page">
        <p>No order data found. <span onClick={() => navigate('/build-pizza')} style={{ color: '#e53e3e', cursor: 'pointer' }}>Build a pizza first →</span></p>
      </div>
    </>
  );

  const { selection, details, total } = state;

  const runDemoPayment = async () => {
    toast.loading('Simulating payment...', { id: 'pay' });
    await new Promise(r => setTimeout(r, 1500));

    try {
      const { data: orderData } = await createRazorpayOrder(total);

      const { data: verifyData } = await verifyPayment({
        razorpayOrderId: orderData.orderId,
        razorpayPaymentId: `demo_pay_${Date.now()}`,
        razorpaySignature: 'demo_sig',
        demoMode: true,
      });

      if (verifyData.verified) {
        const { data: newOrder } = await createOrder({
          pizza: selection,
          deliveryAddress: address,
          totalAmount: total,
          razorpayOrderId: orderData.orderId,
          razorpayPaymentId: `demo_pay_${Date.now()}`,
          razorpaySignature: 'demo_sig',
        });
        toast.dismiss('pay');
        toast.success('🎉 Order placed! (Demo Mode)');
        navigate(`/order/${newOrder.order._id}`);
      }
    } catch (err) {
      toast.dismiss('pay');
      toast.error(err.response?.data?.message || 'Order failed');
    }
  };

  const runRazorpayPayment = async (orderData) => {
    return new Promise((resolve, reject) => {
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'PizzaHub',
        description: 'Custom Pizza Order',
        order_id: orderData.orderId,
        handler: async (response) => {
          try {
            const { data: verifyData } = await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            if (verifyData.verified) {
              const { data: newOrder } = await createOrder({
                pizza: selection,
                deliveryAddress: address,
                totalAmount: total,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
              toast.success('🎉 Order placed!');
              navigate(`/order/${newOrder.order._id}`);
              resolve();
            }
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled')),
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#e53e3e' },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    });
  };

  const handlePayment = async () => {
    if (!address.street || !address.city || !address.pincode) {
      return toast.error('Please fill in your delivery address');
    }
    setLoading(true);

    try {
      const { data: orderData } = await createRazorpayOrder(total);

      // Demo mode — backend returns demoMode: true when keys are placeholders
      if (orderData.demoMode) {
        setLoading(false);
        await runDemoPayment();
        return;
      }

      // Real Razorpay — check script is loaded
      if (!window.Razorpay) {
        // Try loading the script dynamically
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
        });
      }

      await runRazorpayPayment(orderData);
    } catch (err) {
      if (err.message !== 'Payment cancelled') {
        toast.error(err.response?.data?.message || 'Payment failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <h1>📋 Order Summary</h1>
          <p>Review your pizza before checkout</p>
        </div>

        <div className="grid-2">
          {/* Pizza details */}
          <div className="card">
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>🍕 Your Custom Pizza</h2>
            {[
              { label: 'Base', value: details.baseName, emoji: '🫓' },
              { label: 'Sauce', value: details.sauceName, emoji: '🍅' },
              { label: 'Cheese', value: details.cheeseName, emoji: '🧀' },
              { label: 'Vegetables', value: details.vegetableNames?.length ? details.vegetableNames.join(', ') : 'None', emoji: '🥦' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
                <span style={{ color: '#666' }}>{row.emoji} {row.label}</span>
                <span style={{ fontWeight: 600 }}>{row.value}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', marginTop: 8 }}>
              <span style={{ fontWeight: 700, fontSize: 18 }}>Total</span>
              <span style={{ fontWeight: 800, fontSize: 22, color: '#e53e3e' }}>₹{total}</span>
            </div>
          </div>

          {/* Address */}
          <div className="card">
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>📍 Delivery Address</h2>
            {[
              { key: 'street', label: 'Street Address', placeholder: '123 Main Street' },
              { key: 'city', label: 'City', placeholder: 'Mumbai' },
              { key: 'state', label: 'State', placeholder: 'Maharashtra' },
              { key: 'pincode', label: 'Pincode', placeholder: '400001' },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label>{f.label}</label>
                <input type="text" placeholder={f.placeholder} value={address[f.key]}
                  onChange={e => setAddress({ ...address, [f.key]: e.target.value })} />
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ marginTop: 24 }}>
          <div className="alert alert-info" style={{ marginBottom: 16 }}>
            💡 <strong>Demo Mode active</strong> — No real payment needed. Clicking "Pay" will simulate a successful payment automatically.
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 20 }}>Total: ₹{total}</div>
              <div style={{ color: '#666', fontSize: 13 }}>Demo payment — no real money charged</div>
            </div>
            <button
              className="btn btn-primary"
              onClick={handlePayment}
              disabled={loading}
              style={{ minWidth: 200, padding: '16px 32px', fontSize: 16 }}>
              {loading ? '⏳ Processing...' : '💳 Proceed to Pay'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderSummary;
