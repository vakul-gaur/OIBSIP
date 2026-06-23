const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { protect } = require('../middleware/auth');

const isRealKey = () => {
  const key = process.env.RAZORPAY_KEY_ID || '';
  return key.startsWith('rzp_') && !key.includes('XXX') && key.length > 20;
};

// POST /api/payment/create-order
router.post('/create-order', protect, async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Invalid amount' });

    if (!isRealKey()) {
      return res.json({
        orderId: `demo_order_${Date.now()}`,
        amount: Math.round(amount * 100),
        currency: 'INR',
        keyId: 'demo',
        demoMode: true,
      });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      demoMode: false,
    });
  } catch (error) {
    console.error('❌ Payment create error:', error);
    res.status(500).json({ message: 'Payment initiation failed', error: error.message });
  }
});

// POST /api/payment/verify
router.post('/verify', protect, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, demoMode } = req.body;

    if (demoMode || !isRealKey()) {
      return res.json({ verified: true, message: 'Demo payment verified' });
    }

    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature === razorpaySignature) {
      res.json({ verified: true, message: 'Payment verified' });
    } else {
      res.status(400).json({ verified: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('❌ Payment verify error:', error);
    res.status(500).json({ message: 'Verification error', error: error.message });
  }
});

module.exports = router;
